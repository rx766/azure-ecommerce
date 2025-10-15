# Azure E-Commerce Full-Stack Application

A modern, cloud-native e-commerce platform built entirely on Microsoft Azure services.

## 🏗️ Architecture

- **Frontend**: React.js + Tailwind CSS (Azure Static Web Apps)
- **Backend**: Node.js + Azure Functions
- **Database**: Azure Table Storage
- **Authentication**: Azure AD B2C
- **Storage**: Azure Blob Storage
- **CI/CD**: GitHub Actions

## 🌐 Features

### Admin Portal
- Secure login with Azure AD B2C
- Product CRUD operations
- Order management and status updates
- Customer management
- Analytics dashboard

### Consumer Portal
- User registration/login
- Product browsing with filters
- Shopping cart functionality
- Order placement and tracking
- Profile management

## 📁 Project Structure

```
azure-ecommerce/
├── frontend/                 # React application
├── backend/                  # Azure Functions
├── .github/workflows/        # CI/CD pipelines
├── azure-configs/           # Azure deployment configs
└── README.md
```

## 🚀 Quick Start

1. Clone the repository
2. Set up Azure services (see Azure Setup section)
3. Configure environment variables
4. Deploy to Azure

## 📋 Prerequisites

- Node.js 18+
- Azure CLI
- Azure subscription
- GitHub account

## ☁️ Azure Services Required

- Azure Static Web Apps
- Azure Functions
- Azure Table Storage
- Azure Blob Storage
- Azure AD B2C

## 🔧 Setup Instructions

See individual README files in `frontend/` and `backend/` directories for detailed setup instructions.