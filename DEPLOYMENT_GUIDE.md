# Azure E-Commerce Deployment Guide

This guide provides step-by-step instructions to deploy the full-stack e-commerce application on Microsoft Azure.

## 📋 Prerequisites

- Azure subscription with sufficient credits
- Node.js 18+ installed locally
- Azure CLI installed and configured
- GitHub account
- Basic understanding of Azure services

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Azure AD B2C  │    │ Azure Static    │    │ Azure Functions │
│  (Auth Service) │◄───┤   Web Apps      │◄───┤   (Backend)     │
│                 │    │   (Frontend)    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
                              ┌─────────────────┐     │
                              │ Azure Table     │◄────┤
                              │ Storage (DB)    │     │
                              └─────────────────┘     │
                                                      │
                              ┌─────────────────┐     │
                              │ Azure Blob      │◄────┘
                              │ Storage (Files) │
                              └─────────────────┘
```

## ⚙️ Step-by-Step Deployment

### 1. Create Azure Resources

#### 1.1 Create Resource Group
```bash
az group create --name rg-ecommerce --location eastus
```

#### 1.2 Create Storage Account
```bash
az storage account create \
    --name yourstorageaccount \
    --resource-group rg-ecommerce \
    --location eastus \
    --sku Standard_LRS \
    --kind StorageV2
```

#### 1.3 Create Tables in Storage Account
```bash
# Get connection string
az storage account show-connection-string --name yourstorageaccount --resource-group rg-ecommerce

# Create tables (replace connection string)
az storage table create --name products --connection-string "your-connection-string"
az storage table create --name users --connection-string "your-connection-string"
az storage table create --name orders --connection-string "your-connection-string"
```

#### 1.4 Create Function App
```bash
az functionapp create \
    --resource-group rg-ecommerce \
    --consumption-plan-location eastus \
    --runtime node \
    --runtime-version 18 \
    --functions-version 4 \
    --name your-function-app-name \
    --storage-account yourstorageaccount
```

### 2. Set Up Azure AD B2C

#### 2.1 Create B2C Tenant
1. Go to Azure Portal → Create a resource → Azure Active Directory B2C
2. Choose "Create a new Azure AD B2C Tenant"
3. Provide organization name and domain name
4. Select subscription and resource group

#### 2.2 Register Application
1. In B2C portal, go to App registrations → New registration
2. Name: "E-Commerce Frontend"
3. Redirect URI: `https://your-static-web-app.azurestaticapps.net/`
4. Note down the Application (client) ID

#### 2.3 Create User Flow
1. Go to User flows → New user flow
2. Choose "Sign up and sign in"
3. Version: Recommended
4. Configure user attributes and claims

### 3. Configure Environment Variables

#### 3.1 Frontend Environment Variables
Create `frontend/.env.local`:
```bash
REACT_APP_AZURE_CLIENT_ID=your-b2c-client-id
REACT_APP_AZURE_AUTHORITY=https://yourtenant.b2clogin.com/yourtenant.onmicrosoft.com/B2C_1_signupsignin
REACT_APP_AZURE_KNOWN_AUTHORITY=yourtenant.b2clogin.com
REACT_APP_API_BASE_URL=https://your-function-app.azurewebsites.net/api
REACT_APP_BLOB_BASE_URL=https://yourstorageaccount.blob.core.windows.net
```

#### 3.2 Backend Environment Variables
Update `backend/local.settings.json`:
```json
{
  "IsEncrypted": false,
  "Values": {
    "AZURE_STORAGE_CONNECTION_STRING": "your-storage-connection-string",
    "AZURE_TABLE_STORAGE_CONNECTION_STRING": "your-table-storage-connection-string",
    "AZURE_BLOB_STORAGE_CONNECTION_STRING": "your-blob-storage-connection-string",
    "AZURE_AD_B2C_TENANT_ID": "your-tenant-id",
    "AZURE_AD_B2C_CLIENT_ID": "your-client-id"
  }
}
```

### 4. Deploy Backend (Azure Functions)

#### 4.1 Local Testing
```bash
cd backend
npm install
func start
```

#### 4.2 Deploy to Azure
```bash
func azure functionapp publish your-function-app-name
```

#### 4.3 Configure Function App Settings
```bash
az functionapp config appsettings set --name your-function-app-name --resource-group rg-ecommerce --settings \
    "AZURE_STORAGE_CONNECTION_STRING=your-connection-string" \
    "AZURE_TABLE_STORAGE_CONNECTION_STRING=your-connection-string" \
    "AZURE_BLOB_STORAGE_CONNECTION_STRING=your-connection-string"
```

### 5. Deploy Frontend (Static Web Apps)

#### 5.1 Create Static Web App
```bash
az staticwebapp create \
    --name your-static-web-app \
    --resource-group rg-ecommerce \
    --source https://github.com/yourusername/azure-ecommerce \
    --location eastus \
    --branch main \
    --app-location "/frontend" \
    --output-location "build"
```

#### 5.2 Configure GitHub Secrets
In your GitHub repository, add these secrets:
- `AZURE_STATIC_WEB_APPS_API_TOKEN`: From Static Web App deployment
- `REACT_APP_AZURE_CLIENT_ID`: B2C Application ID
- `REACT_APP_AZURE_AUTHORITY`: B2C Authority URL
- `REACT_APP_AZURE_KNOWN_AUTHORITY`: B2C Domain
- `REACT_APP_API_BASE_URL`: Function App URL
- `REACT_APP_BLOB_BASE_URL`: Blob Storage URL

### 6. Set Up CI/CD Pipeline

The GitHub Actions workflow in `.github/workflows/azure-deploy.yml` will automatically:
1. Build the React frontend with environment variables
2. Deploy to Azure Static Web Apps
3. Deploy Azure Functions backend
4. Handle pull request previews

## 🔧 Configuration Details

### CORS Configuration
Ensure CORS is properly configured in your Function App:
```bash
az functionapp cors add --name your-function-app-name --resource-group rg-ecommerce --allowed-origins "https://your-static-web-app.azurestaticapps.net"
```

### Custom Domain (Optional)
1. Add custom domain in Static Web Apps settings
2. Configure DNS records
3. Update B2C redirect URLs

## 🧪 Testing the Application

### 1. Create Test Data
Use the admin portal to:
1. Add sample products
2. Create user accounts
3. Test order flow

### 2. Test User Flows
1. Sign up as a new consumer
2. Browse products and add to cart
3. Complete checkout process
4. Login as admin and manage orders

## 🔍 Monitoring and Troubleshooting

### Application Insights
Enable Application Insights for both Static Web Apps and Functions:
```bash
az functionapp config appsettings set --name your-function-app-name --resource-group rg-ecommerce --settings "APPLICATIONINSIGHTS_CONNECTION_STRING=your-app-insights-connection"
```

### Common Issues
1. **CORS Errors**: Ensure Function App CORS is configured
2. **B2C Authentication**: Verify redirect URLs match exactly
3. **Database Connection**: Check storage account connection strings
4. **API Calls**: Verify Function App URLs and routes

## 💰 Cost Optimization

- Use consumption-based pricing for Functions
- Leverage free tier of Static Web Apps
- Monitor storage usage
- Implement caching where appropriate

## 🔐 Security Considerations

- Enable HTTPS only
- Configure proper CORS policies  
- Use managed identities where possible
- Regular security updates
- Monitor access logs

## 📝 Next Steps

1. Implement payment processing
2. Add email notifications
3. Set up monitoring and alerts
4. Add comprehensive testing
5. Implement caching layer
6. Add search functionality
7. Implement inventory tracking

## 📞 Support

- Check Azure documentation for service-specific issues
- Review application logs in Azure Portal
- Test locally using Azure Storage Emulator
- Use Azure CLI for debugging

---

This deployment creates a production-ready e-commerce platform on Azure with automatic CI/CD, authentication, and scalable architecture.