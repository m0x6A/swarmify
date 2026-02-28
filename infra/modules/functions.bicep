@description('Functions app name')
param name string

@description('Azure region')
param location string

@secure()
param cosmosConnectionString string

param eventGridEndpoint string

resource storageAccount 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: replace('${name}st', '-', '')
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
}

resource hostingPlan 'Microsoft.Web/serverfarms@2023-12-01' = {
  name: '${name}-plan'
  location: location
  sku: {
    name: 'FC1'
    tier: 'FlexConsumption'
  }
  kind: 'functionapp'
  properties: {
    reserved: true
  }
}

resource functionApp 'Microsoft.Web/sites@2023-12-01' = {
  name: name
  location: location
  kind: 'functionapp,linux'
  properties: {
    serverFarmId: hostingPlan.id
    siteConfig: {
      appSettings: [
        { name: 'AzureWebJobsStorage', value: 'DefaultEndpointsProtocol=https;AccountName=${storageAccount.name};AccountKey=${storageAccount.listKeys().keys[0].value}' }
        { name: 'FUNCTIONS_EXTENSION_VERSION', value: '~4' }
        { name: 'FUNCTIONS_WORKER_RUNTIME', value: 'node' }
        { name: 'WEBSITE_NODE_DEFAULT_VERSION', value: '~22' }
        { name: 'COSMOS_CONNECTION_STRING', value: cosmosConnectionString }
        { name: 'EVENT_GRID_ENDPOINT', value: eventGridEndpoint }
      ]
      linuxFxVersion: 'NODE|22'
    }
  }
}

output name string = functionApp.name
