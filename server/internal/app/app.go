package app

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"poster/server/internal/config"
	"poster/server/internal/db"
	"poster/server/internal/handlers"
	"poster/server/internal/middleware"
)

func Run() error {
	cfg := config.Load()
	database, err := db.New(cfg.DBPath)
	if err != nil {
		return err
	}

	r := gin.Default()
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	authHandler := &handlers.AuthHandler{DB: database, JWTSecret: cfg.JWTSecret}
	posterHandler := &handlers.PosterHandler{DB: database}

	api := r.Group("/api")
	{
		api.POST("/register", authHandler.Register)
		api.POST("/login", authHandler.Login)

		secured := api.Group("")
		secured.Use(middleware.JWT(cfg.JWTSecret))
		{
			secured.GET("/posters", posterHandler.List)
			secured.GET("/posters/:id", posterHandler.Get)
			secured.POST("/posters/save", posterHandler.Save)
			secured.GET("/oss/sts", handlers.GetOSSCredentials)
			secured.POST("/oss/sign-url", handlers.SignOSSURL)
			secured.POST("/ai/generate-image", handlers.GenerateAIImage)
		}
	}

	if fi, err := os.Stat(cfg.StaticPath); err == nil && fi.IsDir() {
		r.Static("/assets", filepath.Join(cfg.StaticPath, "assets"))
		r.NoRoute(func(c *gin.Context) {
			if c.Request.Method == http.MethodGet {
				c.File(filepath.Join(cfg.StaticPath, "index.html"))
				return
			}
			c.JSON(http.StatusNotFound, gin.H{"error": "not found"})
		})
	}

	return r.Run(fmt.Sprintf(":%s", cfg.Port))
}
