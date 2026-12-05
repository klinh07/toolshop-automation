import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly root: Locator;

  // Product listing
  readonly productCards: Locator;

  // Search
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly searchResetButton: Locator;
  readonly searchCaption: Locator;
  readonly searchTerm: Locator;
  readonly searchResultCount: Locator;

  // Sorting
  readonly sortSelect: Locator;

  // Filters
  readonly filterPanel: Locator;
  readonly mobileFilterToggle: Locator;
  readonly ecoFriendlyCheckbox: Locator;
  readonly minPriceSlider: Locator;
  readonly maxPriceSlider: Locator;

  // Pagination
  readonly pagination: Locator;
  readonly currentPageIndicator: Locator;
  readonly previousPageButton: Locator;
  readonly nextPageButton: Locator;

  // Operation states
  readonly searchCompleted: Locator;
  readonly sortingCompleted: Locator;
  readonly filterCompleted: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('app-overview');

    // Product listing
    this.productCards = this.root.getByTestId(/^product-\d+$/);

    // Search
    this.searchInput = this.root.getByTestId('search-query');
    this.searchButton = this.root.getByTestId('search-submit');
    this.searchResetButton = this.root.getByTestId('search-reset');
    this.searchCaption = this.root.getByTestId('search-caption');
    this.searchTerm = this.root.getByTestId('search-term');
    this.searchResultCount = this.root.getByTestId('search-result-count');

    // Sorting
    this.sortSelect = this.root.getByTestId('sort');

    // Filters
    this.filterPanel = this.root.getByTestId('filters').and(this.root.locator('div'));

    this.mobileFilterToggle = this.root.getByTestId('filters').and(this.root.locator('a'));

    this.ecoFriendlyCheckbox = this.root.getByTestId('eco-friendly-filter');

    this.minPriceSlider = this.root.getByRole('slider', {
      name: 'ngx-slider',
      exact: true,
    });

    this.maxPriceSlider = this.root.getByRole('slider', {
      name: 'ngx-slider-max',
      exact: true,
    });

    // Pagination
    this.pagination = this.root.getByRole('navigation', {
      name: 'Pagination',
      exact: true,
    });

    this.currentPageIndicator = this.pagination.locator('[aria-live="polite"]');

    this.previousPageButton = this.pagination.locator('a').filter({ hasText: /Previous/ });

    this.nextPageButton = this.pagination.locator('a').filter({ hasText: /Next/ });

    // Operation states
    this.searchCompleted = this.root.getByTestId('search_completed');
    this.sortingCompleted = this.root.getByTestId('sorting_completed');
    this.filterCompleted = this.root.getByTestId('filter_completed');
  }

  // Navigation

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  // Product listing

  getProductCard(productId: string | number): Locator {
    return this.root.getByTestId(`product-${productId}`);
  }

  getProductCardByName(productName: string): Locator {
    return this.productCards.filter({
      has: this.page.getByRole('heading', {
        name: productName,
        exact: true,
      }),
    });
  }

  async selectProduct(productName: string): Promise<void> {
    await this.getProductCardByName(productName).click();
  }

  async selectProductById(productId: string | number): Promise<void> {
    await this.getProductCard(productId).click();
  }

  // Search

  async searchProduct(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
  }

  async clearSearch(): Promise<void> {
    await this.searchResetButton.click();
  }

  // Sorting

  async sortBy(label: string): Promise<void> {
    await this.sortSelect.selectOption({ label });
  }

  // Category and brand filters

  getCategoryCheckbox(categoryId: string | number): Locator {
    return this.root.getByTestId(`category-${categoryId}`);
  }

  getBrandCheckbox(brandId: string | number): Locator {
    return this.root.getByTestId(`brand-${brandId}`);
  }

  async filterByCategory(categoryId: string | number, checked = true): Promise<void> {
    await this.getCategoryCheckbox(categoryId).setChecked(checked);
  }

  async filterByBrand(brandId: string | number, checked = true): Promise<void> {
    await this.getBrandCheckbox(brandId).setChecked(checked);
  }

  async setEcoFriendly(checked = true): Promise<void> {
    await this.ecoFriendlyCheckbox.setChecked(checked);
  }

  // Price controls

  async increaseMinPrice(): Promise<void> {
    await this.minPriceSlider.press('ArrowRight');
  }

  async decreaseMinPrice(): Promise<void> {
    await this.minPriceSlider.press('ArrowLeft');
  }

  async increaseMaxPrice(): Promise<void> {
    await this.maxPriceSlider.press('ArrowRight');
  }

  async decreaseMaxPrice(): Promise<void> {
    await this.maxPriceSlider.press('ArrowLeft');
  }

  // Pagination

  getPageButton(pageNumber: number): Locator {
    return this.pagination.locator('a').filter({
      hasText: new RegExp(`^page\\s*${pageNumber}$`),
    });
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.getPageButton(pageNumber).click();
  }

  async nextPage(): Promise<void> {
    await this.nextPageButton.click();
  }

  async previousPage(): Promise<void> {
    await this.previousPageButton.click();
  }

  // Mobile

  async openMobileFilters(): Promise<void> {
    await this.mobileFilterToggle.click();
  }
}
