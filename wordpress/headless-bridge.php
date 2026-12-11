<?php
/**
 * Plugin Name: Headless bridge
 * Description: Connects WordPress to the Next.js site: the Preview button opens drafts there, and publishing or updating content rebuilds it.
 * Version: 0.1.0
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 *
 * Install as a must-use plugin: copy this file to wp-content/mu-plugins/.
 * Settings go in wp-config.php (never in the database, so they can't be
 * read from the admin):
 *
 *   define( 'HEADLESS_FRONTEND_URL', 'https://example.com' );
 *   define( 'HEADLESS_PREVIEW_SECRET', '…the same value as PREVIEW_SECRET on the site…' );
 *   define( 'HEADLESS_DEPLOY_HOOK', 'https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/…' );
 *   define( 'HEADLESS_PREVIEW_PUBLISHED', false ); // see the previewer role below
 *
 * Each setting is optional: without it, that part does nothing.
 */

defined( 'ABSPATH' ) || exit;

/**
 * A narrow role for the site's preview login. Previews must read every
 * author's drafts, which a Contributor can't, and an Editor could also
 * publish and delete. This role can read and edit drafts, nothing more: no
 * publishing, no deleting, no media uploads, no users or settings.
 *
 * Unsaved edits to an already-published page are only readable by someone
 * allowed to edit published content. That is off by default, because the
 * preview login could then change live pages (still never publish or
 * delete). To preview those edits too, add to wp-config.php:
 *
 *   define( 'HEADLESS_PREVIEW_PUBLISHED', true );
 */
add_action(
	'init',
	function () {
		$caps = array(
			'read'               => true,
			'edit_posts'         => true,
			'edit_others_posts'  => true,
			'read_private_posts' => true,
			'edit_pages'         => true,
			'edit_others_pages'  => true,
			'read_private_pages' => true,
		);
		$published = defined( 'HEADLESS_PREVIEW_PUBLISHED' ) && HEADLESS_PREVIEW_PUBLISHED;
		$role      = get_role( 'headless_previewer' );
		if ( ! $role ) {
			$role = add_role( 'headless_previewer', 'Headless previewer', $caps );
		}
		// Keep the two "published" capabilities in step with the setting.
		// Only writes when something changed, so it costs nothing per request.
		foreach ( array( 'edit_published_posts', 'edit_published_pages' ) as $cap ) {
			if ( $published && ! $role->has_cap( $cap ) ) {
				$role->add_cap( $cap );
			} elseif ( ! $published && $role->has_cap( $cap ) ) {
				$role->remove_cap( $cap );
			}
		}
	}
);

/**
 * Post types whose changes rebuild the site. Filter to add custom post types.
 *
 * @return string[]
 */
function headless_bridge_post_types() {
	return (array) apply_filters( 'headless_bridge_post_types', array( 'post', 'page', 'product' ) );
}

/**
 * The Preview button opens the draft on the site, not on WordPress's theme.
 * Pages and posts only; other types keep WordPress's own preview.
 */
add_filter(
	'preview_post_link',
	function ( $link, $post ) {
		if ( ! defined( 'HEADLESS_FRONTEND_URL' ) || ! defined( 'HEADLESS_PREVIEW_SECRET' ) ) {
			return $link;
		}
		if ( ! in_array( $post->post_type, array( 'post', 'page' ), true ) ) {
			return $link;
		}
		return add_query_arg(
			array(
				'secret' => rawurlencode( HEADLESS_PREVIEW_SECRET ),
				'kind'   => $post->post_type,
				'id'     => (int) $post->ID,
			),
			trailingslashit( HEADLESS_FRONTEND_URL ) . 'api/preview'
		);
	},
	10,
	2
);

/**
 * Starts a rebuild of the site through its deploy hook. Non-blocking, so
 * saving never waits for it. Cloudflare queues bursts safely, so every
 * change asks for its own build and none is lost.
 *
 * Also callable by hand: do_action( 'headless_bridge_rebuild' ), for example
 * `wp eval "do_action( 'headless_bridge_rebuild' );"` after a menu change.
 */
function headless_bridge_rebuild() {
	if ( ! defined( 'HEADLESS_DEPLOY_HOOK' ) || ! HEADLESS_DEPLOY_HOOK ) {
		return;
	}
	wp_remote_post(
		HEADLESS_DEPLOY_HOOK,
		array(
			'timeout'  => 5,
			'blocking' => false,
		)
	);
}
add_action( 'headless_bridge_rebuild', 'headless_bridge_rebuild' );

/** Publishing, updating, unpublishing or trashing visible content rebuilds the site. */
add_action(
	'transition_post_status',
	function ( $new_status, $old_status, $post ) {
		if ( wp_is_post_revision( $post ) || wp_is_post_autosave( $post ) ) {
			return;
		}
		if ( ! in_array( $post->post_type, headless_bridge_post_types(), true ) ) {
			return;
		}
		if ( 'publish' === $new_status || 'publish' === $old_status ) {
			headless_bridge_rebuild();
		}
	},
	10,
	3
);

/** A product going in or out of stock (orders do this) rebuilds, so the site never shows the wrong stock. */
add_action(
	'woocommerce_product_set_stock_status',
	function () {
		headless_bridge_rebuild();
	}
);
