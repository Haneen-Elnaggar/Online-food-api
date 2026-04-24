const axios = require('axios');

const ApiError = require('../utills/apiError');

const restaurant = [31.160078, 30.970066];
exports.getDistanceAndTimeDelivary = async(userLocation)=>{
    try{
        const url = 'https://api.openrouteservice.org/v2/directions/driving-car';

        const response = await axios.get(
            url,
            {
                params:{
                    start:`${restaurant[0]},${restaurant[1]}`,
                    end:`${userLocation[0]},${userLocation[1]}`,
                },
                headers:{
                    Authorization:process.env.ORS_API_KEY
                }
            }
        );

        const feature = response.data.features[0];

        if (!feature) {
        throw new Error("No route found");
        }

        const distanceInKm = feature.properties.summary.distance / 1000;
        const durationInMinutes = feature.properties.summary.duration / 60;

        return {distanceInKm,durationInMinutes};
    }
    catch(err){
        throw new ApiError(`Failed to calculate distance or time, the error: ${err}`,500);
    }
};