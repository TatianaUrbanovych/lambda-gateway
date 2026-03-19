import { APIGatewayProxyEventV2 } from 'aws-lambda'
import { stat } from 'fs'

export const lambdaFunc = async (event: any) => {
  console.log('Event: ', event)
  return {
    message: 'Hello world',
  }
}

export const homeRoute = async (event: APIGatewayProxyEventV2) => {
  console.log('Home route event: ', event)
  return {
    statusCode: 200,
    body: JSON.stringify({ message: 'Welcome to the home route API!' }),
  }
}
