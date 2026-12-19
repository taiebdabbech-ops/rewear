import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavouriteService } from '../../core/favourite.service';
import { Listing } from '../../core/models';
import { UserService } from '../../core/user.service';
import { ConditionLabel } from '../condition-label/condition-label';
import { Icon } from '../icon/icon';
import { SellerBadge } from '../seller-badge/seller-badge';
import { Tilt } from '../tilt/tilt';

/** Card used on every listing grid: photo, name, price, size, condition and seller badge. */
@Component({
  selector: 'app-product-card',
  imports: [RouterLink, ConditionLabel, SellerBadge, Icon, Tilt],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  readonly listing = input.required<Listing>();

  private readonly users = inject(UserService);
  private readonly favourites = inject(FavouriteService);

  /** Seller of the item (for the badge), read from the users already loaded. */
  readonly seller = computed(() => this.users.byId(this.listing().sellerId));
  readonly isFavourite = computed(() => this.favourites.ids().has(this.listing().id));
  /** First photo, or a neutral drawing when the item has none. */
  readonly photo = computed(() => this.listing().photos[0] ?? 'images/placeholder.svg');

  /**
   * Click on the heart. The card is a link, so the click must not open the product page.
   * FavouriteService then saves it and shows the toast (or sends visitors to Log in).
   */
  toggleFavourite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.favourites.toggleAndNotify(this.listing().id);
  }
}
