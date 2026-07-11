import { Response } from 'express';
import Product from '../models/Product';
import Review from '../models/Review';
import { AuthRequest } from '../middleware/authMiddleware';

const getAllProducts = async (req: any, res: Response): Promise<void> => {
  try {
    const { category, minPrice, maxPrice, sort, search, page = 1, limit = 12 } = req.query;

    // Build filter object
    const filter: any = {};

    if (category) {
      filter.category = category;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    // Determine sort
    let sortObj: any = { createdAt: -1 };
    if (sort === 'price-low') sortObj = { price: 1 };
    if (sort === 'price-high') sortObj = { price: -1 };
    if (sort === 'rating') sortObj = { rating: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };

    // Pagination
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get products
    const products = await Product.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum);

    const total = await Product.countDocuments(filter);

    res.status(200).json({
      success: true,
      products,
      pagination: {
        total,
        pages: Math.ceil(total / limitNum),
        currentPage: pageNum,
        limit: limitNum
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getProductById = async (req: any, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    // Get reviews for this product
    const reviews = await Review.find({ product: id });

    // Get related products
    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: id }
    }).limit(5);

    res.status(200).json({
      success: true,
      product,
      reviews,
      relatedProducts
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, brand, price, discount, stock, images, specifications } = req.body;

    const product = new Product({
      title,
      description,
      category,
      brand,
      price,
      discount,
      stock,
      images,
      specifications
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, description, category, brand, price, discount, stock, images, specifications } = req.body;

    const product = await Product.findByIdAndUpdate(
      id,
      { title, description, category, brand, price, discount, stock, images, specifications },
      { new: true, runValidators: true }
    );

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    // Delete associated reviews
    await Review.deleteMany({ product: id });

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getCategories = async (req: any, res: Response): Promise<void> => {
  try {
    const categories = await Product.distinct('category');
    res.status(200).json({
      success: true,
      categories
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct, getCategories };
