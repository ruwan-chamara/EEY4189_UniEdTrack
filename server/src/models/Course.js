import mongoose from 'mongoose';
const {Schema,model} = mongoose;

const couseSchema = new Schema({
    code : {type:String , required:true, unique: true, uppercase: true, trim:ture},
    name : {type:String, required:true},
    credits: {type:Number,default:0, min:1},
    semester:{type:String, default:''},
    coordinator:{type:Schema.Types.ObjectId, ref:'User'},
    students:[{type:Schema.Types.ObjectId, ref:'User'}],
},{timestamps:true});


export const Course = model('Course', couseSchema)