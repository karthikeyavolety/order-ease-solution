import mongoose, { Document, Schema } from 'mongoose';

interface ICartItem {
  product: mongoose.Types.ObjectId;
  quantity: number;
}

interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const cartSchema = new Schema<ICart>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, 'Quantity must be at least 1'],
          default: 1
        }
      }
    ]
  },
  { timestamps: true }
);

// Populate product details when fetching cart
cartSchema.pre('findOne', function (next) {
  this.populate('items.product');
  next();
});

cartSchema.pre('find', function (next) {
  this.populate('items.product');
  next();
});

export default mongoose.model<ICart>('Cart', cartSchema);
