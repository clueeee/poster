package config

import (
	"os"
	"strconv"
)

type Config struct {
	Port              string
	JWTSecret         string
	DBPath            string
	StaticPath        string
	OSSRegion         string
	OSSBucket         string
	OSSAccessKey      string
	OSSSecretKey      string
	OSSRoleArn        string
	OSSRoleSession    string
	OSSExternalID     string
	OSSSTSDurationSec int
}

func Load() Config {
	return Config{
		Port:         getEnv("PORT", "8080"),
		JWTSecret:    getEnv("JWT_SECRET", "dev-secret-change-me"),
		DBPath:       getEnv("DB_PATH", "./data/poster.db"),
		StaticPath:   getEnv("STATIC_PATH", "../client/dist"),
		OSSRegion:         getEnv("OSS_REGION", "oss-cn-hangzhou"),
		OSSBucket:         getEnv("OSS_BUCKET", "demo-bucket"),
		OSSAccessKey:      getEnv("OSS_ACCESS_KEY", ""),
		OSSSecretKey:      getEnv("OSS_SECRET_KEY", ""),
		OSSRoleArn:        getEnv("OSS_ROLE_ARN", ""),
		OSSRoleSession:    getEnv("OSS_ROLE_SESSION_NAME", "poster-editor"),
		OSSExternalID:     getEnv("OSS_EXTERNAL_ID", ""),
		OSSSTSDurationSec: getEnvInt("OSS_STS_DURATION_SECONDS", 900),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func getEnvInt(key string, fallback int) int {
	v := os.Getenv(key)
	if v == "" {
		return fallback
	}
	n, err := strconv.Atoi(v)
	if err != nil {
		return fallback
	}
	return n
}
