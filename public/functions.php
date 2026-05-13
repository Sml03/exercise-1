<?php
/**
 * Case Results Custom Post Type
 *
 * Registers the CPT, metaboxes, REST endpoints, and AJAX handlers.
 * All meta values are sanitized on save and escaped on output.
 *
 * @package LegalFirmTheme
 */

// ─── 1. Register Custom Post Type ────────────────────────────────────────────

add_action( 'init', 'lftheme_register_case_results_cpt' );
function lftheme_register_case_results_cpt(): void {
	$labels = array(
		'name'               => _x( 'Case Results', 'post type general name', 'legal-firm' ),
		'singular_name'      => _x( 'Case Result', 'post type singular name', 'legal-firm' ),
		'menu_name'          => _x( 'Case Results', 'admin menu', 'legal-firm' ),
		'add_new'            => __( 'Add New', 'legal-firm' ),
		'add_new_item'       => __( 'Add New Case Result', 'legal-firm' ),
		'edit_item'          => __( 'Edit Case Result', 'legal-firm' ),
		'new_item'           => __( 'New Case Result', 'legal-firm' ),
		'view_item'          => __( 'View Case Result', 'legal-firm' ),
		'search_items'       => __( 'Search Case Results', 'legal-firm' ),
		'not_found'          => __( 'No case results found.', 'legal-firm' ),
		'not_found_in_trash' => __( 'No case results found in Trash.', 'legal-firm' ),
	);

	$args = array(
		'labels'             => $labels,
		'public'             => true,
		'publicly_queryable' => true,
		'show_ui'            => true,
		'show_in_menu'       => true,
		'query_var'          => true,
		'rewrite'            => array( 'slug' => 'case-results' ),
		'capability_type'    => 'post',
		'has_archive'        => true,
		'hierarchical'       => false,
		'menu_position'      => 5,
		'menu_icon'          => 'dashicons-clipboard',
		'supports'           => array( 'title', 'editor', 'thumbnail', 'excerpt' ),
		'show_in_rest'       => true,
	);

	register_post_type( 'case_result', $args );
}

// ─── 2. Register Custom Metabox ──────────────────────────────────────────────

add_action( 'add_meta_boxes', 'lftheme_add_case_result_metabox' );
function lftheme_add_case_result_metabox(): void {
	add_meta_box(
		'case_result_details',
		__( 'Case Details', 'legal-firm' ),
		'lftheme_render_case_result_metabox',
		'case_result',
		'normal',
		'high'
	);
}

function lftheme_render_case_result_metabox( WP_Post $post ): void {
	wp_nonce_field( 'lftheme_save_case_result_meta', 'lftheme_case_result_nonce' );

	$case_type         = get_post_meta( $post->ID, '_case_type', true );
	$settlement_amount = get_post_meta( $post->ID, '_settlement_amount', true );
	$case_duration     = get_post_meta( $post->ID, '_case_duration', true );
	$client_city       = get_post_meta( $post->ID, '_client_city', true );
	$client_state      = get_post_meta( $post->ID, '_client_state', true );
	$case_year         = get_post_meta( $post->ID, '_case_year', true );

	$case_types = array(
		'personal-injury'    => __( 'Personal Injury', 'legal-firm' ),
		'car-accident'       => __( 'Car Accident', 'legal-firm' ),
		'slip-and-fall'      => __( 'Slip & Fall', 'legal-firm' ),
		'medical-malpractice' => __( 'Medical Malpractice', 'legal-firm' ),
	);

	$current_year = (int) date( 'Y' );
	?>
	<style>
		.lftheme-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 8px 0; }
		.lftheme-meta-field { display: flex; flex-direction: column; gap: 4px; }
		.lftheme-meta-field label { font-weight: 600; font-size: 13px; }
		.lftheme-meta-field input,
		.lftheme-meta-field select { width: 100%; padding: 6px 8px; border: 1px solid #ddd; border-radius: 4px; }
	</style>
	<div class="lftheme-meta-grid">
		<div class="lftheme-meta-field">
			<label for="case_type"><?php esc_html_e( 'Case Type', 'legal-firm' ); ?></label>
			<select name="case_type" id="case_type">
				<option value=""><?php esc_html_e( '— Select —', 'legal-firm' ); ?></option>
				<?php foreach ( $case_types as $value => $label ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $case_type, $value ); ?>>
						<?php echo esc_html( $label ); ?>
					</option>
				<?php endforeach; ?>
			</select>
		</div>

		<div class="lftheme-meta-field">
			<label for="settlement_amount"><?php esc_html_e( 'Settlement Amount ($)', 'legal-firm' ); ?></label>
			<input
				type="number"
				name="settlement_amount"
				id="settlement_amount"
				value="<?php echo esc_attr( $settlement_amount ); ?>"
				min="0"
				step="1"
				placeholder="e.g. 500000"
			/>
		</div>

		<div class="lftheme-meta-field">
			<label for="case_duration"><?php esc_html_e( 'Case Duration (months)', 'legal-firm' ); ?></label>
			<input
				type="number"
				name="case_duration"
				id="case_duration"
				value="<?php echo esc_attr( $case_duration ); ?>"
				min="1"
				max="120"
				placeholder="e.g. 18"
			/>
		</div>

		<div class="lftheme-meta-field">
			<label for="case_year"><?php esc_html_e( 'Case Year', 'legal-firm' ); ?></label>
			<select name="case_year" id="case_year">
				<option value=""><?php esc_html_e( '— Select Year —', 'legal-firm' ); ?></option>
				<?php for ( $y = $current_year; $y >= $current_year - 20; $y-- ) : ?>
					<option value="<?php echo esc_attr( $y ); ?>" <?php selected( (int) $case_year, $y ); ?>>
						<?php echo esc_html( $y ); ?>
					</option>
				<?php endfor; ?>
			</select>
		</div>

		<div class="lftheme-meta-field">
			<label for="client_city"><?php esc_html_e( 'Client City', 'legal-firm' ); ?></label>
			<input
				type="text"
				name="client_city"
				id="client_city"
				value="<?php echo esc_attr( $client_city ); ?>"
				placeholder="e.g. Chicago"
			/>
		</div>

		<div class="lftheme-meta-field">
			<label for="client_state"><?php esc_html_e( 'Client State', 'legal-firm' ); ?></label>
			<input
				type="text"
				name="client_state"
				id="client_state"
				value="<?php echo esc_attr( $client_state ); ?>"
				maxlength="2"
				placeholder="e.g. IL"
				style="text-transform:uppercase"
			/>
		</div>
	</div>
	<?php
}

// ─── 3. Save Metabox Data ────────────────────────────────────────────────────

add_action( 'save_post_case_result', 'lftheme_save_case_result_meta' );
function lftheme_save_case_result_meta( int $post_id ): void {
	// Verify nonce.
	if ( ! isset( $_POST['lftheme_case_result_nonce'] ) ) {
		return;
	}
	if ( ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['lftheme_case_result_nonce'] ) ), 'lftheme_save_case_result_meta' ) ) {
		return;
	}

	// Bail on autosave / bulk edit.
	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}
	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$allowed_case_types = array( 'personal-injury', 'car-accident', 'slip-and-fall', 'medical-malpractice' );

	if ( isset( $_POST['case_type'] ) ) {
		$case_type = sanitize_text_field( wp_unslash( $_POST['case_type'] ) );
		if ( in_array( $case_type, $allowed_case_types, true ) ) {
			update_post_meta( $post_id, '_case_type', $case_type );
		}
	}

	if ( isset( $_POST['settlement_amount'] ) ) {
		$amount = absint( wp_unslash( $_POST['settlement_amount'] ) );
		update_post_meta( $post_id, '_settlement_amount', $amount );
	}

	if ( isset( $_POST['case_duration'] ) ) {
		$duration = absint( wp_unslash( $_POST['case_duration'] ) );
		$duration = max( 1, min( 120, $duration ) );
		update_post_meta( $post_id, '_case_duration', $duration );
	}

	if ( isset( $_POST['client_city'] ) ) {
		update_post_meta( $post_id, '_client_city', sanitize_text_field( wp_unslash( $_POST['client_city'] ) ) );
	}

	if ( isset( $_POST['client_state'] ) ) {
		$state = strtoupper( sanitize_text_field( wp_unslash( $_POST['client_state'] ) ) );
		$state = substr( $state, 0, 2 );
		update_post_meta( $post_id, '_client_state', $state );
	}

	if ( isset( $_POST['case_year'] ) ) {
		$year = absint( wp_unslash( $_POST['case_year'] ) );
		$current_year = (int) date( 'Y' );
		if ( $year >= $current_year - 20 && $year <= $current_year ) {
			update_post_meta( $post_id, '_case_year', $year );
		}
	}
}

// ─── 4. High-Value Cases Query Function ─────────────────────────────────────

/**
 * Returns up to 5 published case results with settlement >= $100,000.
 *
 * Uses a single meta_query + JOIN so WordPress fetches everything in one pass,
 * avoiding the N+1 problem. Meta values are cast to SIGNED for numeric comparison.
 *
 * @param string $case_type Optional slug to filter by case type.
 * @return WP_Post[]
 */
function lftheme_get_high_value_cases( string $case_type = '' ): array {
	$meta_query = array(
		'relation' => 'AND',
		array(
			'key'     => '_settlement_amount',
			'value'   => 100000,
			'compare' => '>=',
			'type'    => 'NUMERIC',
		),
	);

	if ( $case_type ) {
		$meta_query[] = array(
			'key'     => '_case_type',
			'value'   => sanitize_text_field( $case_type ),
			'compare' => '=',
		);
	}

	$args = array(
		'post_type'      => 'case_result',
		'post_status'    => 'publish',
		'posts_per_page' => 5,
		'orderby'        => array( '_settlement_amount' => 'DESC' ),
		'meta_key'       => '_settlement_amount',
		'meta_type'      => 'NUMERIC',
		'meta_query'     => $meta_query,
		// Prefetch all needed meta in one extra query rather than per-post lookups.
		'update_post_meta_cache' => true,
		'update_post_term_cache' => false,
		'no_found_rows'          => true,
	);

	$query = new WP_Query( $args );
	return $query->posts;
}

// ─── 5. Display Function (Schema.org + Responsive Grid) ──────────────────────

/**
 * Renders the high-value cases grid.
 *
 * Outputs valid Schema.org LegalService microdata for SEO / rich snippets.
 *
 * @param string $case_type Optional filter slug.
 * @return string HTML output.
 */
function lftheme_render_high_value_cases( string $case_type = '' ): string {
	$cases = lftheme_get_high_value_cases( $case_type );

	if ( empty( $cases ) ) {
		return '<p class="no-cases">' . esc_html__( 'No high-value cases found.', 'legal-firm' ) . '</p>';
	}

	$case_type_labels = array(
		'personal-injury'     => 'Personal Injury',
		'car-accident'        => 'Car Accident',
		'slip-and-fall'       => 'Slip & Fall',
		'medical-malpractice' => 'Medical Malpractice',
	);

	ob_start();
	?>
	<section class="case-results-grid" aria-label="<?php esc_attr_e( 'Featured Case Results', 'legal-firm' ); ?>">
		<?php foreach ( $cases as $case ) :
			$settlement   = (int) get_post_meta( $case->ID, '_settlement_amount', true );
			$case_type_v  = get_post_meta( $case->ID, '_case_type', true );
			$duration     = (int) get_post_meta( $case->ID, '_case_duration', true );
			$city         = get_post_meta( $case->ID, '_client_city', true );
			$state        = get_post_meta( $case->ID, '_client_state', true );
			$year         = (int) get_post_meta( $case->ID, '_case_year', true );
			$label        = $case_type_labels[ $case_type_v ] ?? ucwords( str_replace( '-', ' ', $case_type_v ) );
			$formatted    = '$' . number_format( $settlement );
			$location     = trim( esc_html( $city ) . ( $state ? ', ' . esc_html( $state ) : '' ) );
		?>
		<article
			class="case-card"
			itemscope
			itemtype="https://schema.org/LegalService"
			data-case-type="<?php echo esc_attr( $case_type_v ); ?>"
			data-settlement="<?php echo esc_attr( $settlement ); ?>"
			data-post-id="<?php echo esc_attr( $case->ID ); ?>"
		>
			<a
				href="<?php echo esc_url( get_permalink( $case->ID ) ); ?>"
				class="case-card__link"
				aria-label="<?php echo esc_attr( sprintf( __( 'View case: %s', 'legal-firm' ), get_the_title( $case->ID ) ) ); ?>"
			>
				<header class="case-card__header">
					<span class="case-badge case-badge--<?php echo esc_attr( $case_type_v ); ?>" itemprop="serviceType">
						<?php echo esc_html( $label ); ?>
					</span>
					<?php if ( $year ) : ?>
						<time class="case-card__year" datetime="<?php echo esc_attr( $year ); ?>" itemprop="foundingDate">
							<?php echo esc_html( $year ); ?>
						</time>
					<?php endif; ?>
				</header>

				<h3 class="case-card__title" itemprop="name">
					<?php echo esc_html( get_the_title( $case->ID ) ); ?>
				</h3>

				<p class="case-card__amount" itemprop="priceRange">
					<span class="sr-only"><?php esc_html_e( 'Settlement:', 'legal-firm' ); ?></span>
					<?php echo esc_html( $formatted ); ?>
				</p>

				<?php if ( $case->post_excerpt ) : ?>
					<p class="case-card__excerpt" itemprop="description">
						<?php echo esc_html( $case->post_excerpt ); ?>
					</p>
				<?php endif; ?>

				<footer class="case-card__footer">
					<?php if ( $location ) : ?>
						<span class="case-card__location" itemprop="areaServed">
							<?php echo esc_html( $location ); ?>
						</span>
					<?php endif; ?>
					<?php if ( $duration ) : ?>
						<span class="case-card__duration">
							<?php echo esc_html( sprintf( _n( '%d month', '%d months', $duration, 'legal-firm' ), $duration ) ); ?>
						</span>
					<?php endif; ?>
				</footer>
			</a>
		</article>
		<?php endforeach; ?>
	</section>
	<?php
	return ob_get_clean();
}

// ─── 6. AJAX Handlers ────────────────────────────────────────────────────────

add_action( 'wp_ajax_filter_case_results', 'lftheme_ajax_filter_case_results' );
add_action( 'wp_ajax_nopriv_filter_case_results', 'lftheme_ajax_filter_case_results' );

function lftheme_ajax_filter_case_results(): void {
	check_ajax_referer( 'case_results_nonce', 'nonce' );

	$case_type = isset( $_POST['case_type'] ) ? sanitize_text_field( wp_unslash( $_POST['case_type'] ) ) : '';

	$allowed_types = array( '', 'personal-injury', 'car-accident', 'slip-and-fall', 'medical-malpractice' );
	if ( ! in_array( $case_type, $allowed_types, true ) ) {
		wp_send_json_error( array( 'message' => 'Invalid case type.' ), 400 );
	}

	wp_send_json_success( array( 'html' => lftheme_render_high_value_cases( $case_type ) ) );
}

// ─── 7. Enqueue Frontend Scripts ─────────────────────────────────────────────

add_action( 'wp_enqueue_scripts', 'lftheme_enqueue_case_results_scripts' );
function lftheme_enqueue_case_results_scripts(): void {
	if ( ! is_post_type_archive( 'case_result' ) && ! is_singular( 'case_result' ) ) {
		return;
	}

	wp_enqueue_script(
		'lftheme-case-results',
		get_template_directory_uri() . '/assets/js/case-results.js',
		array(),
		filemtime( get_template_directory() . '/assets/js/case-results.js' ),
		true
	);

	wp_localize_script(
		'lftheme-case-results',
		'lfCaseResults',
		array(
			'ajaxUrl' => admin_url( 'admin-ajax.php' ),
			'nonce'   => wp_create_nonce( 'case_results_nonce' ),
		)
	);
}

// ─── 8. Register Meta for REST API ───────────────────────────────────────────

add_action( 'init', 'lftheme_register_case_result_meta' );
function lftheme_register_case_result_meta(): void {
	$meta_fields = array(
		'_case_type'         => array( 'type' => 'string' ),
		'_settlement_amount' => array( 'type' => 'integer' ),
		'_case_duration'     => array( 'type' => 'integer' ),
		'_client_city'       => array( 'type' => 'string' ),
		'_client_state'      => array( 'type' => 'string' ),
		'_case_year'         => array( 'type' => 'integer' ),
	);

	foreach ( $meta_fields as $key => $schema ) {
		register_post_meta(
			'case_result',
			$key,
			array(
				'show_in_rest'  => true,
				'single'        => true,
				'type'          => $schema['type'],
				'auth_callback' => function () {
					return current_user_can( 'edit_posts' );
				},
			)
		);
	}
}
