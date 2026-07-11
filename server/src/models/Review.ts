import mongoose, { Document, Schema } from 'mongoose';

interface IReview extends Document {
  user: mongoose.Types.ObjectId;
  product: mongoose.Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      required: [true, 'Please provide a comment'],
      minlength: [10, 'Comment must be at least 10 characters']
    }
  },
  { timestamps: true }
);

// Prevent duplicate reviews from same user on same product
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

// Populate user details
reviewSchema.pre('findOne', function (next) {
  this.populate('user', 'name');
  next();
});

reviewSchema.pre('find', function (next) {
  this.populate('user', 'name');
  next();
});

export default mongoose.model<IReview>('Review', reviewSchema);
