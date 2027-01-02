import Agent from "../model/agent.model.js";

export const createAgent=async (req,res)=>{
    try {
        const {name,knowledgeBase,instructions,tools}=req.body
        if(!name || !knowledgeBase|| !instructions|| !tools)
            return res.status(400).json({message:"Send all the details"})

        const userId=req.user?._id

        const existingAgentName=await Agent.findOne({name, userId})
        if (existingAgentName){
            return res.status(400).json({message:"Agent Already Exists"})

        }

        const agent=await Agent.create({
            name,knowledgeBase,instructions,tools,userId
        })
        return res.status(201).json(agent)
    } catch(error) {
        return res.status(500).json({message:`create agent error ${error}`})

    }
}


export const getAllAgent=async (req,res)=>{
    try {
        const userId=req.user?._id
        
        const agents=await Agent.find({
            userId
        })
        return res.status(200).json(agents)
    } catch(error) {
        return res.status(500).json({message:`get all agents error ${error}`})

    }
}

export const getAgentById=async (req,res)=>{
    try {
        const userId=req.user?._id
        const agentId=req.params.id
        const agent=await Agent.findOne({ _id: agentId, userId })
        if (!agent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        
        
        return res.status(200).json(agent)
    } catch(error) {
        return res.status(500).json({message:`get agent error ${error}`})

    }
}



export const deleteAgent=async (req,res)=>{
    try {
        
        const userId=req.user?._id
        const agentId=req.params.id
        const agent=await Agent.findOneAndDelete({ _id: agentId, userId })
        if (!agent) {
            return res.status(404).json({ message: "Agent not found" })
        }

        
        
        return res.status(200).json(agent)
    } catch(error) {
        return res.status(500).json({message:`Delete agent error ${error}`})

    }
}