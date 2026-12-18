"""Inference wrappers for trained Kopilogi AI artifacts."""

from .category_predictor import MenuCategoryPredictor
from .menu_recommender import MenuRecommender

__all__ = ["MenuCategoryPredictor", "MenuRecommender"]
