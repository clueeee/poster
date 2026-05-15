package main

import (
	"log"
	"os"

	"github.com/joho/godotenv"
	"poster/server/internal/app"
)

func main() {
	cwd, _ := os.Getwd()
	_ = godotenv.Load(".env", "server/.env", "../server/.env")
	log.Printf("cwd=%s", cwd)
	log.Printf("env loaded: DASHSCOPE_API_KEY=%t OSS_REGION=%t OSS_BUCKET=%t OSS_ACCESS_KEY=%t OSS_SECRET_KEY=%t OSS_ROLE_ARN=%t",
		os.Getenv("DASHSCOPE_API_KEY") != "",
		os.Getenv("OSS_REGION") != "",
		os.Getenv("OSS_BUCKET") != "",
		os.Getenv("OSS_ACCESS_KEY") != "",
		os.Getenv("OSS_SECRET_KEY") != "",
		os.Getenv("OSS_ROLE_ARN") != "",
	)
	if err := app.Run(); err != nil {
		log.Fatal(err)
	}
}
