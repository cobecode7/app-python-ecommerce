#!/usr/bin/env python3
"""
Script to run the e-commerce API server with proper configuration
"""
import uvicorn
import sys
import os

def main():
    """
    Main function to start the FastAPI server
    """
    print("Starting e-commerce API server...")
    print("Available at: http://127.0.0.1:8000")
    print("Documentation at: http://127.0.0.1:8000/docs")
    
    # Run the uvicorn server with proper configuration
    uvicorn.run(
        "main:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
        reload_dirs=["."],  # Reload when files in current directory change
        log_level="info"
    )

if __name__ == "__main__":
    main()