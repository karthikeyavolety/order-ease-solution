import { Response } from 'express';
import Review from '../models/Review';
import Product from '../models/Product';
import { AuthRequest } from '../middleware/authMiddleware';

const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { productId, rating, comment } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    // Check if user already reviewed this product
    const existingReview = await Review.findOne({
      user: req.user.id,
      product: productId
    });

    if (existingReview) {
      res.status(409).json({ success: false, message: 'You have already reviewed this product' });
      return;
    }

    // Create review
    const review = new Review({
      user: req.user.id,
      product: productId,
      rating,
      comment
    });

    await review.save();
    await review.populate('user', 'name');

    // Update product rating
    const allReviews = await Review.find({ product: productId });
    const averageRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Product.findByIdAndUpdate(
      productId,
      {
        rating: Math.round(averageRating * 10) / 10,
        reviews: allReviews.length
      }
    );

    res.status(201).json({
      success: true,
      message: 'Review created successfully',
      review
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductReviews = async (req: any, res: Response): Promise<void> => {
  try {
    const { productId } = req.params;

    const reviews = await Review.find({ product: productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      reviews
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export { createReview, getProductReviews };
