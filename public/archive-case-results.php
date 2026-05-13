<?php
/**
 * Archive Template: Case Results
 *
 * Displays the filterable grid of case results.
 * AJAX filter is progressive-enhanced: falls back to URL ?case_type=… without JS.
 *
 * @package LegalFirmTheme
 */

get_header();

$active_type = isset( $_GET['case_type'] ) ? sanitize_text_field( wp_unslash( $_GET['case_type'] ) ) : '';

$case_types = array(
	''                    => __( 'All Cases', 'legal-firm' ),
	'personal-injury'     => __( 'Personal Injury', 'legal-firm' ),
	'car-accident'        => __( 'Car Accident', 'legal-firm' ),
	'slip-and-fall'       => __( 'Slip & Fall', 'legal-firm' ),
	'medical-malpractice' => __( 'Medical Malpractice', 'legal-firm' ),
);
?>

<main id="primary" class="site-main case-results-archive">
	<div class="container">

		<header class="archive-header">
			<h1 class="archive-title"><?php esc_html_e( 'Our Case Results', 'legal-firm' ); ?></h1>
			<p class="archive-description">
				<?php esc_html_e( 'Every case is different. The results below reflect our commitment to maximum recovery for our clients.', 'legal-firm' ); ?>
			</p>
		</header>

		<!-- Filter Bar -------------------------------------------------------->
		<nav
			class="case-filter-bar"
			aria-label="<?php esc_attr_e( 'Filter cases by type', 'legal-firm' ); ?>"
			data-case-filter
		>
			<?php foreach ( $case_types as $slug => $label ) : ?>
				<button
					type="button"
					class="filter-btn<?php echo $active_type === $slug ? ' filter-btn--active' : ''; ?>"
					data-type="<?php echo esc_attr( $slug ); ?>"
					aria-pressed="<?php echo $active_type === $slug ? 'true' : 'false'; ?>"
				>
					<?php echo esc_html( $label ); ?>
				</button>
			<?php endforeach; ?>
		</nav>

		<!-- Status region announced to screen readers on AJAX update --------->
		<p
			class="sr-only"
			aria-live="polite"
			aria-atomic="true"
			id="case-filter-status"
		></p>

		<!-- Results Grid ———————————————————————————————————————————————————-->
		<div id="case-results-container" class="case-results-container">
			<?php echo lftheme_render_high_value_cases( $active_type ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
		</div>

		<!-- No-JS fallback pagination ---------------------------------------->
		<noscript>
			<form method="get" action="<?php echo esc_url( get_post_type_archive_link( 'case_result' ) ); ?>">
				<select name="case_type">
					<?php foreach ( $case_types as $slug => $label ) : ?>
						<option value="<?php echo esc_attr( $slug ); ?>" <?php selected( $active_type, $slug ); ?>>
							<?php echo esc_html( $label ); ?>
						</option>
					<?php endforeach; ?>
				</select>
				<button type="submit"><?php esc_html_e( 'Filter', 'legal-firm' ); ?></button>
			</form>
		</noscript>

	</div><!-- .container -->
</main>

<?php get_footer(); ?>
