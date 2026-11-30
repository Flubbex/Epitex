function generateRandomString(baseArray) {
    return crypto.getRandomValues(baseArray).toHex()
}

function createUNIDGenerator(length=4){
    return ()=>{
        const baseArray = new Uint8Array(length)
        return generateRandomString(baseArray)
    }
}
export default createUNIDGenerator()
