import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Lead, LeadDocument } from '../schemas/lead.schema';
import { Comment, CommentDocument } from '../schemas/comment.schema';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class LeadsService {
  constructor(
    @InjectModel(Lead.name) private leadModel: Model<LeadDocument>,
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
  ) {}

  async create(createLeadDto: CreateLeadDto): Promise<Lead> {
    const lead = new this.leadModel(createLeadDto);
    return lead.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    status?: string,
    q?: string,
    sort: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc',
  ): Promise<{ data: Lead[]; total: number; page: number; limit: number }> {
    const filter: any = {};
    if (status) filter.status = status;
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { company: { $regex: q, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const sortObj: any = { [sort]: order === 'asc' ? 1 : -1 };
    const [data, total] = await Promise.all([
      this.leadModel.find(filter).sort(sortObj).skip(skip).limit(limit).exec(),
      this.leadModel.countDocuments(filter),
    ]);
    return { data, total, page, limit };
  }

  async findOne(id: string): Promise<Lead> {
    const lead = await this.leadModel.findById(id).exec();
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async update(id: string, updateLeadDto: UpdateLeadDto): Promise<Lead> {
    const lead = await this.leadModel.findByIdAndUpdate(id, updateLeadDto, { new: true }).exec();
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async remove(id: string): Promise<void> {
    const result = await this.leadModel.findByIdAndDelete(id).exec();
    if (!result) throw new NotFoundException('Lead not found');
    await this.commentModel.deleteMany({ leadId: new Types.ObjectId(id) }).exec();
  }

  async getComments(leadId: string): Promise<Comment[]> {
    return this.commentModel.find({ leadId: new Types.ObjectId(leadId) }).sort({ createdAt: -1 }).exec();
  }

  async addComment(leadId: string, createCommentDto: CreateCommentDto): Promise<Comment> {
    const lead = await this.leadModel.findById(leadId).exec();
    if (!lead) throw new NotFoundException('Lead not found');
    const comment = new this.commentModel({ leadId: new Types.ObjectId(leadId), ...createCommentDto });
    return comment.save();
  }
}