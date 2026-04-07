import mongoose from 'mongoose'

let mongoMemoryServer

const startInMemoryMongo = async () => {
  let MongoMemoryServer

  try {
    ;({ MongoMemoryServer } = await import('mongodb-memory-server'))
  } catch (error) {
    throw new Error(
      'Unable to start the in-memory MongoDB fallback. Install "mongodb-memory-server" in backend or set a working MONGODB_URI.'
    )
  }

  mongoMemoryServer = await MongoMemoryServer.create()
  const uri = mongoMemoryServer.getUri()
  console.log('⚡ Using in-memory MongoDB for local development')
  await mongoose.connect(uri)
  return mongoMemoryServer
}

const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI

  if (!mongoUri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is not defined in the environment.')
    }

    await startInMemoryMongo()
    return
  }

  try {
    await mongoose.connect(mongoUri)
    console.log('MongoDB connected')
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      throw error
    }

    console.warn(
      '⚠️  Could not connect to MongoDB using MONGODB_URI; falling back to in-memory MongoDB for local development.'
    )
    await startInMemoryMongo()
  }
}

export default connectDB
