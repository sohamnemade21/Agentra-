import mongoose from "mongoose";

const agentSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique:true
    },
    description: {
        type: String,
        default: ""
    },
    instructions: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: ""
    },
    knowledgeBase: {
        type: String,
        required: true
    },
    tools: [{
        type: String,
        required: true,
        trim:true

    } 
    ],
    isActive:{
        type:Boolean,
        default:true
    },

    retrieval: {
        type: String,
        default: ""
    },
    conversationMemory: {
        type: String,
        default: ""
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref:"User"
    }
})

const Agent=mongoose.model("Agent",agentSchema)
export default Agent;