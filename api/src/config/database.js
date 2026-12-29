const {connect, connection} = require('mongoose');
const ENV = require('./env');



const connectDB = async () => {
    try {
        await connect(ENV.MONGO_URI);    
            console.log('MongoDB connected successfully');
            return connection; // Return the connection object for further use  
            
        
    } catch (error) {
        console.error('Error connecting to MongoDB:', error);
        throw error; // Rethrow the error to be handled by the caller
    }   
}      

module.exports = connectDB