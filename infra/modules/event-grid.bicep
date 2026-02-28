@description('Event Grid topic name')
param name string

@description('Azure region')
param location string

resource topic 'Microsoft.EventGrid/topics@2024-06-01-preview' = {
  name: name
  location: location
  properties: {
    inputSchema: 'CloudEventSchemaV1_0'
  }
}

output endpoint string = topic.properties.endpoint
output name string = topic.name
