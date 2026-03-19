import { APIGatewayProxyEventV2 } from 'aws-lambda'
import { fetchSecret } from '../utils/fetchSecret'
import crypto from 'crypto'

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

export const createProfileRoute = async (event: APIGatewayProxyEventV2) => {
  console.log('Create profile route event: ', event)
  const requestBody = JSON.parse(event.body ?? '{}')
  return {
    statusCode: 201,
    body: JSON.stringify({
      message: 'Profile created successfully!',
      username: requestBody.username,
    }),
  }
}

export const welcomeRoute = async (event: APIGatewayProxyEventV2) => {
  const username = process.env.USERNAME || 'Guest'
  const message = username ? `Welcome ${username}!` : 'Welcome Guest!'
  return {
    statusCode: 201,
    body: JSON.stringify({
      message: message,
      username: username,
    }),
  }
}

export const loginRoute = async (event: APIGatewayProxyEventV2) => {
  try {
    const { username } = JSON.parse(event.body ?? '{}')
    const secretValue = await fetchSecret(process.env.SECRET_ID!)
    const { encryptionKey } = JSON.parse(secretValue)
    const hashedUsername = crypto
      .createHmac('sha256', encryptionKey)
      .update(username)
      .digest('hex')
    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `User ${username} logged in successfully!`,
        username: hashedUsername,
      }),
    }
  } catch (error) {
    console.error('Error occurred while processing login request:', error)
    return {
      statusCode: 500,
      body: JSON.stringify({
        message: 'Something went wrong',
      }),
    }
  }
}
