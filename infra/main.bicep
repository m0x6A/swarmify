targetScope = 'resourceGroup'

@description('Environment name (dev, staging, prod)')
param environmentName string

@description('Azure region for all resources')
param location string = resourceGroup().location

@description('Unique suffix for resource names')
param resourceToken string = uniqueString(resourceGroup().id)

// --- Module deployments ---

module cosmos 'modules/cosmos-db.bicep' = {
  name: 'cosmos-db'
  params: {
    name: 'agenthub-cosmos-${resourceToken}'
    location: location
    databaseName: 'agenthub'
    containerName: 'agents'
  }
}

module signalr 'modules/signalr.bicep' = {
  name: 'signalr'
  params: {
    name: 'agenthub-signalr-${resourceToken}'
    location: location
  }
}

module eventGrid 'modules/event-grid.bicep' = {
  name: 'event-grid'
  params: {
    name: 'agenthub-events-${resourceToken}'
    location: location
  }
}

module containerApp 'modules/container-apps.bicep' = {
  name: 'container-apps'
  params: {
    name: 'agenthub-api-${resourceToken}'
    location: location
    cosmosConnectionString: cosmos.outputs.connectionString
    signalrConnectionString: signalr.outputs.connectionString
  }
}

module functions 'modules/functions.bicep' = {
  name: 'functions'
  params: {
    name: 'agenthub-func-${resourceToken}'
    location: location
    cosmosConnectionString: cosmos.outputs.connectionString
    eventGridEndpoint: eventGrid.outputs.endpoint
  }
}

module monitoring 'modules/monitoring.bicep' = {
  name: 'monitoring'
  params: {
    name: 'agenthub-monitor-${resourceToken}'
    location: location
  }
}
