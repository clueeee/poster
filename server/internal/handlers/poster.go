package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"poster/server/internal/models"
)

type PosterHandler struct {
	DB *gorm.DB
}

type savePosterReq struct {
	ID    uint   `json:"id"`
	Title string `json:"title"`
	Data  string `json:"data" binding:"required"`
}

func userIDFromCtx(c *gin.Context) uint {
	uid, _ := c.Get("userID")
	return uid.(uint)
}

func (h *PosterHandler) Save(c *gin.Context) {
	var req savePosterReq
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	uid := userIDFromCtx(c)

	if req.ID == 0 {
		poster := models.Poster{UserID: uid, Title: req.Title, Data: req.Data}
		if poster.Title == "" {
			poster.Title = "未命名海报"
		}
		if err := h.DB.Create(&poster).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "保存失败"})
			return
		}
		c.JSON(http.StatusOK, poster)
		return
	}

	var poster models.Poster
	if err := h.DB.Where("id = ? AND user_id = ?", req.ID, uid).First(&poster).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "海报不存在"})
		return
	}
	if req.Title != "" {
		poster.Title = req.Title
	}
	poster.Data = req.Data
	if err := h.DB.Save(&poster).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "更新失败"})
		return
	}
	c.JSON(http.StatusOK, poster)
}

func (h *PosterHandler) List(c *gin.Context) {
	uid := userIDFromCtx(c)
	var posters []models.Poster
	h.DB.Where("user_id = ?", uid).Order("updated_at DESC").Find(&posters)
	c.JSON(http.StatusOK, posters)
}

func (h *PosterHandler) Get(c *gin.Context) {
	uid := userIDFromCtx(c)
	id := c.Param("id")
	var poster models.Poster
	if err := h.DB.Where("id = ? AND user_id = ?", id, uid).First(&poster).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "海报不存在"})
		return
	}
	c.JSON(http.StatusOK, poster)
}
