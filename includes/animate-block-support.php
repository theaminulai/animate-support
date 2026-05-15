<?php
/**
 * Animate.css block support — PHP server-side layer.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Registers animationName and animationSpeed on blocks that declare
 * the animation support.
 *
 * Called during block type registration — the PHP equivalent of the
 * blocks.registerBlockType filter on the JavaScript side.
 *
 * @param WP_Block_Type $block_type
 */
function animate_support_register_attribute( $block_type ) {
    if ( ! block_has_support( $block_type, array( 'animation' ), false ) ) {
        return;
    }

    if ( ! $block_type->attributes ) {
        $block_type->attributes = array();
    }

    if ( ! array_key_exists( 'animationName', $block_type->attributes ) ) {
        $block_type->attributes['animationName'] = array(
            'type'    => 'string',
            'default' => '',
        );
    }

    if ( ! array_key_exists( 'animationSpeed', $block_type->attributes ) ) {
        $block_type->attributes['animationSpeed'] = array(
            'type'    => 'string',
            'default' => '',
        );
    }
}

/**
 * Returns classes to inject into the block wrapper at render time.
 *
 * WP_Block_Supports merges the returned 'class' value into the block's wrapper
 * automatically via get_block_wrapper_attributes(). No render_block filter
 * is needed.
 *
 * @param WP_Block_Type $block_type
 * @param array         $block_attributes
 * @return array
 */
function animate_support_apply( $block_type, $block_attributes ) {
    // Respect __experimentalSkipSerialization — the block handles output itself.
    if ( wp_should_skip_block_supports_serialization( $block_type, 'animation' ) ) {
        return array();
    }

    if ( ! block_has_support( $block_type, array( 'animation' ), false ) ) {
        return array();
    }

    $animation_name  = $block_attributes['animationName'] ?? '';
    $animation_speed = $block_attributes['animationSpeed'] ?? '';

    if ( empty( $animation_name ) ) {
        return array();
    }

    // animate__animated must never be in the server-rendered output.
    // If the IntersectionObserver finds it already present, it skips
    // the element and the scroll trigger never fires.
    return array(
        'class'         => trim( $animation_speed ),
        'data-animate-name'  => $animation_name,
		'data-animate' => 'true',
    );
}

WP_Block_Supports::get_instance()->register(
    'animation',
    array(
        'register_attribute' => 'animate_support_register_attribute',
        'apply'              => 'animate_support_apply',
    )
);