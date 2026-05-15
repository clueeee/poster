package handlers

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/aliyun/alibaba-cloud-sdk-go/sdk"
	"github.com/aliyun/alibaba-cloud-sdk-go/sdk/auth/credentials"
	"github.com/aliyun/alibaba-cloud-sdk-go/services/sts"
	"github.com/aliyun/aliyun-oss-go-sdk/oss"
	"github.com/gin-gonic/gin"
)

type AIImageReq struct {
	Prompt string `json:"prompt" binding:"required"`
}

type dashscopeImageGenReq struct {
	Model      string `json:"model"`
	Input      struct {
		Prompt string `json:"prompt"`
	} `json:"input"`
	Parameters map[string]any `json:"parameters,omitempty"`
}

type dashscopeImageGenResp struct {
	Output struct {
		TaskID string `json:"task_id"`
		Results []struct {
			URL string `json:"url"`
		} `json:"results"`
		TaskStatus string `json:"task_status"`
	} `json:"output"`
}

type SignURLReq struct {
	Key string `json:"key" binding:"required"`
}

type cachedSTS struct {
	AccessKeyID     string
	AccessKeySecret string
	SecurityToken   string
	ExpireAt        time.Time
}

var (
	stsMu    sync.Mutex
	stsCache cachedSTS
)

func GenerateAIImage(c *gin.Context) {
	var req AIImageReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	apiKey := getEnv("DASHSCOPE_API_KEY", "")
	model := getEnv("DASHSCOPE_IMAGE_MODEL", "wanx2.1-t2i-turbo")
	if apiKey == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "DASHSCOPE_API_KEY is required"})
		return
	}

	var dsReq dashscopeImageGenReq
	dsReq.Model = model
	dsReq.Input.Prompt = strings.TrimSpace(req.Prompt)
	dsReq.Parameters = map[string]any{"size": "1024*1024", "n": 1}

	buf, _ := json.Marshal(dsReq)
	httpReq, err := http.NewRequest(http.MethodPost, "https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis", bytes.NewReader(buf))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "build dashscope request failed"})
		return
	}
	httpReq.Header.Set("Authorization", "Bearer "+apiKey)
	httpReq.Header.Set("Content-Type", "application/json")
	httpReq.Header.Set("X-DashScope-Async", "enable")

	resp, err := http.DefaultClient.Do(httpReq)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "call dashscope failed"})
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)

	if resp.StatusCode >= 300 {
		c.JSON(http.StatusBadGateway, gin.H{"error": fmt.Sprintf("dashscope error: %s", string(body))})
		return
	}

	var dsResp dashscopeImageGenResp
	if err := json.Unmarshal(body, &dsResp); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "parse dashscope response failed"})
		return
	}
	if strings.TrimSpace(dsResp.Output.TaskID) == "" {
		c.JSON(http.StatusBadGateway, gin.H{"error": "dashscope did not return task_id"})
		return
	}

	imageURL, err := pollDashscopeImageResult(apiKey, dsResp.Output.TaskID)
	if err != nil {
		c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
		return
	}
	imageResp, err := http.Get(imageURL)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "download generated image failed"})
		return
	}
	defer imageResp.Body.Close()
	if imageResp.StatusCode >= 300 {
		c.JSON(http.StatusBadGateway, gin.H{"error": "download generated image failed"})
		return
	}
	imgBytes, _ := io.ReadAll(imageResp.Body)

	ossRegion := getEnv("OSS_REGION", "")
	bucketName := getEnv("OSS_BUCKET", "")
	accessKeyId := getEnv("OSS_ACCESS_KEY", "")
	accessKeySecret := getEnv("OSS_SECRET_KEY", "")
	if ossRegion == "" || bucketName == "" || accessKeyId == "" || accessKeySecret == "" {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "OSS config missing"})
		return
	}

	endpoint := fmt.Sprintf("https://%s.aliyuncs.com", ossRegion)
	ossClient, err := oss.New(endpoint, accessKeyId, accessKeySecret)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "init oss client failed"})
		return
	}
	bucket, err := ossClient.Bucket(bucketName)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "init oss bucket failed"})
		return
	}

	objectKey := fmt.Sprintf("poster/ai/%d-%s.png", time.Now().UnixMilli(), randomString(8))
	if err := bucket.PutObject(objectKey, bytes.NewReader(imgBytes)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "upload generated image to oss failed"})
		return
	}

	url, expireAt, err := signOSSReadURL(objectKey)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"url": url, "ossKey": objectKey, "expireAt": expireAt})
}

func GetOSSCredentials(c *gin.Context) {
	region := getEnv("OSS_REGION", "oss-cn-hangzhou")
	bucket := getEnv("OSS_BUCKET", "demo-bucket")

	creds, err := getOrRefreshSTS()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"accessKeyId":     creds.AccessKeyID,
		"accessKeySecret": creds.AccessKeySecret,
		"securityToken":   creds.SecurityToken,
		"bucket":          bucket,
		"region":          region,
		"dir":             "poster/",
	})
}

func SignOSSURL(c *gin.Context) {
	var req SignURLReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	key := strings.TrimSpace(req.Key)
	if key == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "key is required"})
		return
	}

	url, expireAt, err := signOSSReadURL(key)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"url": url, "expireAt": expireAt})
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func pollDashscopeImageResult(apiKey, taskID string) (string, error) {
	queryURL := fmt.Sprintf("https://dashscope.aliyuncs.com/api/v1/tasks/%s", taskID)
	deadline := time.Now().Add(90 * time.Second)

	for time.Now().Before(deadline) {
		req, _ := http.NewRequest(http.MethodGet, queryURL, nil)
		req.Header.Set("Authorization", "Bearer "+apiKey)

		resp, err := http.DefaultClient.Do(req)
		if err != nil {
			return "", fmt.Errorf("query dashscope task failed")
		}
		body, _ := io.ReadAll(resp.Body)
		resp.Body.Close()

		if resp.StatusCode >= 300 {
			return "", fmt.Errorf("query dashscope task error: %s", string(body))
		}

		var taskResp dashscopeImageGenResp
		if err := json.Unmarshal(body, &taskResp); err != nil {
			return "", fmt.Errorf("parse dashscope task response failed")
		}

		status := strings.ToUpper(strings.TrimSpace(taskResp.Output.TaskStatus))
		if status == "SUCCEEDED" {
			if len(taskResp.Output.Results) == 0 || strings.TrimSpace(taskResp.Output.Results[0].URL) == "" {
				return "", fmt.Errorf("dashscope task succeeded but image url is empty")
			}
			return taskResp.Output.Results[0].URL, nil
		}
		if status == "FAILED" || status == "CANCELED" {
			return "", fmt.Errorf("dashscope task failed: %s", string(body))
		}

		time.Sleep(2 * time.Second)
	}

	return "", fmt.Errorf("dashscope task timeout")
}

func signOSSReadURL(key string) (string, int64, error) {
	region := getEnv("OSS_REGION", "")
	bucketName := getEnv("OSS_BUCKET", "")
	accessKeyId := getEnv("OSS_ACCESS_KEY", "")
	accessKeySecret := getEnv("OSS_SECRET_KEY", "")
	if region == "" || bucketName == "" || accessKeyId == "" || accessKeySecret == "" {
		return "", 0, fmt.Errorf("OSS config missing")
	}

	endpoint := fmt.Sprintf("https://%s.aliyuncs.com", region)
	client, err := oss.New(endpoint, accessKeyId, accessKeySecret)
	if err != nil {
		return "", 0, fmt.Errorf("init oss client failed")
	}
	bucket, err := client.Bucket(bucketName)
	if err != nil {
		return "", 0, fmt.Errorf("init oss bucket failed")
	}

	expireSeconds := int64(600)
	url, err := bucket.SignURL(key, oss.HTTPGet, expireSeconds)
	if err != nil {
		return "", 0, fmt.Errorf("sign url failed")
	}
	return url, time.Now().Add(time.Duration(expireSeconds) * time.Second).Unix(), nil
}

func randomString(n int) string {
	const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
	b := make([]byte, n)
	seed := time.Now().UnixNano()
	for i := range b {
		seed = (seed*1664525 + 1013904223) & 0xffffffff
		b[i] = chars[seed%int64(len(chars))]
	}
	return string(b)
}

func getOrRefreshSTS() (cachedSTS, error) {
	stsMu.Lock()
	defer stsMu.Unlock()

	if stsCache.AccessKeyID != "" && time.Until(stsCache.ExpireAt) > 60*time.Second {
		return stsCache, nil
	}

	ossRegion := getEnv("OSS_REGION", "")
	stsRegion := getEnv("STS_REGION", "cn-hangzhou")
	accessKeyId := getEnv("OSS_ACCESS_KEY", "")
	accessKeySecret := getEnv("OSS_SECRET_KEY", "")
	roleArn := getEnv("OSS_ROLE_ARN", "")
	sessionName := getEnv("OSS_ROLE_SESSION_NAME", "poster-editor")
	externalID := getEnv("OSS_EXTERNAL_ID", "")

	if ossRegion == "" || accessKeyId == "" || accessKeySecret == "" || roleArn == "" {
		return cachedSTS{}, fmt.Errorf("STS source credentials not configured. Set OSS_REGION/OSS_ACCESS_KEY/OSS_SECRET_KEY/OSS_ROLE_ARN")
	}

	cfg := sdk.NewConfig()
	cfg.Scheme = "HTTPS"
	cred := credentials.NewAccessKeyCredential(accessKeyId, accessKeySecret)
	client, err := sts.NewClientWithOptions(stsRegion, cfg, cred)
	if err != nil {
		return cachedSTS{}, fmt.Errorf("init sts client failed")
	}

	req := sts.CreateAssumeRoleRequest()
	req.Scheme = "HTTPS"
	req.RoleArn = roleArn
	req.RoleSessionName = sessionName
	req.DurationSeconds = "900"
	if externalID != "" {
		req.ExternalId = externalID
	}

	resp, err := client.AssumeRole(req)
	if err != nil {
		return cachedSTS{}, fmt.Errorf("assume role failed: %v", err)
	}

	expireAt, err := time.Parse(time.RFC3339, resp.Credentials.Expiration)
	if err != nil {
		expireAt = time.Now().Add(10 * time.Minute)
	}

	stsCache = cachedSTS{
		AccessKeyID:     resp.Credentials.AccessKeyId,
		AccessKeySecret: resp.Credentials.AccessKeySecret,
		SecurityToken:   resp.Credentials.SecurityToken,
		ExpireAt:        expireAt,
	}
	return stsCache, nil
}
