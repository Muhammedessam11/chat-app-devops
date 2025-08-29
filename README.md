# Chat Application 

This is a full-stack Chat Application designed for DevOps tasks . The project is containerized with Docker and deployed on Kubernetes using kubeadm. It includes a frontend, backend, MongoDB database and Redis for message caching.

## Features

- **Socket.IO:** Real-time chat with multiple rooms using User registration and login with token-based authentication.
- **MongoDB:** Persistent chat history stored in.
- **Redis:** Fast message delivery.

## Tech Stack

- **Frontend:** HTML, JavaScript, Socket.IO.
- **Backend:** Node.js, Express, Socket.IO.
- **Database:** MongoDB.
- **Cache:** Redis.
- **Deployment:** Docker & Kubernetes (NodePort services for external access).


  ## Deployment with Docker & Kubernetes :
  ### 1. Build Docker Images:
  ```bash
   docker build -t your-dockerhub-user/chat-frontend ./frontend
   docker build -t your-dockerhub-user/chat-backend ./backend
  ### 2. Push Images:
   ```bash
   docker push your-dockerhub-user/chat-frontend
   docker push your-dockerhub-user/chat-backend

  ### 3.Apply Kubernetes Manifests:
  ```bash
   kubectl apply -f k8s/
  