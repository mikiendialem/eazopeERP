import { Request, Response, NextFunction } from "express";
import { createProductSchema, updateProductSchema, createCategorySchema } from "../validators/product.validator";
import * as productService from "../services/product.service";

export async function createCategoryHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createCategorySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await productService.createCategory(parsed.data.name));
  } catch (err) { next(err); }
}

export async function listCategoriesHandler(_req: Request, res: Response, next: NextFunction) {
  try { res.json(await productService.listCategories()); } catch (err) { next(err); }
}

export async function createProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await productService.createProduct(parsed.data));
  } catch (err) { next(err); }
}

export async function listProductsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { categoryId, search } = req.query;
    res.json(await productService.listProducts({
      categoryId: categoryId ? Number(categoryId) : undefined,
      search: search as string | undefined,
    }));
  } catch (err) { next(err); }
}

export async function getProductHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await productService.getProduct(Number(req.params.id))); } catch (err) { next(err); }
}

export async function updateProductHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = updateProductSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.json(await productService.updateProduct(Number(req.params.id), parsed.data));
  } catch (err) { next(err); }
}

export async function archiveProductHandler(req: Request, res: Response, next: NextFunction) {
  try { res.json(await productService.archiveProduct(Number(req.params.id))); } catch (err) { next(err); }
}
