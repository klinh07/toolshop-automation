import { expect, type Locator, type Page } from '@playwright/test';

export class ProductDetailsPage {
  readonly page: Page;

  // Common product information
  readonly productName: Locator;
  readonly productDescription: Locator;
  readonly productImage: Locator;
  readonly categoryBadge: Locator;
  readonly brandBadge: Locator;
  readonly unitPrice: Locator;
  readonly ecoBadge: Locator;
  readonly co2RatingBadge: Locator;
  readonly activeCo2Rating: Locator;

  // Common product actions
  readonly addToCartButton: Locator;
  readonly addToFavouritesButton: Locator;
  readonly outOfStockMessage: Locator;

  // Standard product controls
  readonly quantityInput: Locator;
  readonly increaseQuantityButton: Locator;
  readonly decreaseQuantityButton: Locator;

  // Rental product controls
  readonly rentalRateQualifier: Locator;
  readonly rentalDuration: Locator;
  readonly rentalDurationSlider: Locator;
  readonly rentalTotalPrice: Locator;

  constructor(page: Page) {
    this.page = page;

    // Common product information
    this.productName = page.getByTestId('product-name');
    this.productDescription = page.getByTestId('product-description');

    this.productImage = page.getByRole('img', {
      name: 'A generic square placeholder image with rounded corners in a figure.',
      exact: true,
    });

    this.categoryBadge = page.getByLabel('category', { exact: true });
    this.brandBadge = page.getByLabel('brand', { exact: true });
    this.unitPrice = page.getByTestId('unit-price');
    this.ecoBadge = page.getByTestId('eco-badge');
    this.co2RatingBadge = page.getByTestId('co2-rating-badge');
    this.activeCo2Rating = this.co2RatingBadge.locator('.active');

    // Common product actions
    this.addToCartButton = page.getByTestId('add-to-cart');
    this.addToFavouritesButton = page.getByTestId('add-to-favorites');
    this.outOfStockMessage = page.getByTestId('out-of-stock');

    // Standard product controls
    this.quantityInput = page.getByTestId('quantity');
    this.increaseQuantityButton = page.getByTestId('increase-quantity');
    this.decreaseQuantityButton = page.getByTestId('decrease-quantity');

    // Rental product controls
    this.rentalRateQualifier = page.getByText('per hour', { exact: true });
    this.rentalDuration = page.locator('#duration');
    this.rentalDurationSlider = page.getByRole('slider', {
      name: 'ngx-slider',
      exact: true,
    });
    this.rentalTotalPrice = page.locator('#total-price');
  }

  async goto(productId: string): Promise<void> {
    await this.page.goto(`/#/product/${productId}`);
  }

  async waitForProductLoaded(expectedName: string): Promise<void> {
    await expect(this.productName).toHaveText(expectedName);
  }

  async setQuantity(quantity: number | string): Promise<void> {
    await this.quantityInput.fill(String(quantity));
  }

  async increaseQuantity(): Promise<void> {
    await this.increaseQuantityButton.click();
  }

  async decreaseQuantity(): Promise<void> {
    await this.decreaseQuantityButton.click();
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async addToFavourites(): Promise<void> {
    await this.addToFavouritesButton.click();
  }

  async increaseRentalDuration(): Promise<void> {
    await this.rentalDurationSlider.press('ArrowRight');
  }

  async decreaseRentalDuration(): Promise<void> {
    await this.rentalDurationSlider.press('ArrowLeft');
  }
}
