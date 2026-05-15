<?php
/**
 * Plugin Name: Animate.css Block Support
 * Description: Adds scroll-triggered Animate.css animations to any block via a custom block support.
 * Version:     1.0.0
 * Requires at least: 6.2
 * License:     GPL-2.0-or-later
 */

defined( 'ABSPATH' ) || exit;

require_once plugin_dir_path( __FILE__ ) . 'includes/animate-block-support.php';

/**
 * Enqueues the editor JavaScript and Animate.css inside the block editor.
 * Animate.css must be available in the editor for the live preview to work.
 */
function animate_support_enqueue_editor_assets() {
    $asset_file = plugin_dir_path( __FILE__ ) . 'build/index.asset.php';

    if ( ! file_exists( $asset_file ) ) {
        return;
    }

    $asset = include $asset_file;

    wp_enqueue_script(
        'animate-support-editor',
        plugin_dir_url( __FILE__ ) . 'build/index.js',
        $asset['dependencies'],
        $asset['version'],
        true
    );

    // Load Animate.css in the editor so the live preview works.
    wp_enqueue_style(
        'animate-css',
        'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',
        array(),
        '4.1.1'
    );
}
add_action( 'enqueue_block_editor_assets', 'animate_support_enqueue_editor_assets' );
add_action( 'enqueue_block_assets', 'animate_support_enqueue_editor_assets' ); // Also load in the front-end editor (site editor) for full preview support.
/**
 * Enqueues Animate.css and the IntersectionObserver script on the front end,
 * but only when the current page contains at least one animated block.
 */
function animate_support_enqueue_frontend_assets() {
    if ( ! animate_support_page_has_animated_blocks() ) {
        return;
    }

    wp_enqueue_style(
        'animate-css',
        'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css',
        array(),
        '4.1.1'
    );

    $asset_file = plugin_dir_path( __FILE__ ) . 'build/frontend.asset.php';
    $asset      = file_exists( $asset_file ) ? include $asset_file : array(
        'dependencies' => array(),
        'version'      => '1.0.0',
    );

    wp_enqueue_script(
        'animate-support-frontend',
        plugin_dir_url( __FILE__ ) . 'build/frontend.js',
        $asset['dependencies'],
        $asset['version'],
        true
    );

}
add_action( 'wp_enqueue_scripts', 'animate_support_enqueue_frontend_assets' );

/**
 * Checks whether the current post contains any block with animationName set.
 *
 * @return bool
 */
function animate_support_page_has_animated_blocks() {
    $post = get_post();

    if ( ! $post ) {
        return false;
    }

    if ( strpos( $post->post_content, '"animationName"' ) === false ) {
        return false;
    }

    return animate_support_blocks_have_animation( parse_blocks( $post->post_content ) );
}

/**
 * Recursively checks a block list for a non-empty animationName attribute.
 *
 * @param array $blocks
 * @return bool
 */
function animate_support_blocks_have_animation( $blocks ) {
    foreach ( $blocks as $block ) {
        if ( ! empty( $block['attrs']['animationName'] ) ) {
            return true;
        }
        if ( ! empty( $block['innerBlocks'] ) &&
            animate_support_blocks_have_animation( $block['innerBlocks'] ) ) {
            return true;
        }
    }
    return false;
}