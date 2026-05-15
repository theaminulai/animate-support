// src/index.js
import { InspectorControls } from '@wordpress/block-editor';
import { hasBlockSupport } from '@wordpress/blocks';
import { PanelBody, SelectControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';

// ─── Animation options ────────────────────────────────────────────────────────
// src/index.js (continued)
const ANIMATION_OPTIONS = [
	{ label: __('— None —', 'animate-support'), value: '' },
	// Attention seekers
	{ label: __('Bounce', 'animate-support'), value: 'animate__animated animate__bounce' },
	{ label: __('Flash', 'animate-support'), value: 'animate__animated animate__flash' },
	{ label: __('Pulse', 'animate-support'), value: 'animate__animated animate__pulse' },
	{ label: __('Rubber Band', 'animate-support'), value: 'animate__animated animate__rubberBand' },
	{ label: __('Shake X', 'animate-support'), value: 'animate__animated animate__shakeX' },
	{ label: __('Tada', 'animate-support'), value: 'animate__animated animate__tada' },
	{ label: __('Heart Beat', 'animate-support'), value: 'animate__animated animate__heartBeat' },
	// Fading entrances
	{ label: __('Fade In', 'animate-support'), value: 'animate__animated animate__fadeIn' },
	{ label: __('Fade In Down', 'animate-support'), value: 'animate__animated animate__fadeInDown' },
	{ label: __('Fade In Left', 'animate-support'), value: 'animate__animated animate__fadeInLeft' },
	{ label: __('Fade In Right', 'animate-support'), value: 'animate__animated animate__fadeInRight' },
	{ label: __('Fade In Up', 'animate-support'), value: 'animate__animated animate__fadeInUp' },
	// Zooming entrances
	{ label: __('Zoom In', 'animate-support'), value: 'animate__animated animate__zoomIn' },
	{ label: __('Zoom In Down', 'animate-support'), value: 'animate__animated animate__zoomInDown' },
	{ label: __('Zoom In Up', 'animate-support'), value: 'animate__animated animate__zoomInUp' },
	// Sliding entrances
	{ label: __('Slide In Down', 'animate-support'), value: 'animate__animated animate__slideInDown' },
	{ label: __('Slide In Left', 'animate-support'), value: 'animate__animated animate__slideInLeft' },
	{ label: __('Slide In Right', 'animate-support'), value: 'animate__animated animate__slideInRight' },
	{ label: __('Slide In Up', 'animate-support'), value: 'animate__animated animate__slideInUp' },
	// Back entrances
	{ label: __('Back In Down', 'animate-support'), value: 'animate__animated animate__backInDown' },
	{ label: __('Back In Left', 'animate-support'), value: 'animate__animated animate__backInLeft' },
	{ label: __('Back In Right', 'animate-support'), value: 'animate__animated animate__backInRight' },
	{ label: __('Back In Up', 'animate-support'), value: 'animate__animated animate__backInUp' },
	// Rotating / flipping
	{ label: __('Rotate In', 'animate-support'), value: 'animate__animated animate__rotateIn' },
	{ label: __('Flip In X', 'animate-support'), value: 'animate__animated animate__flipInX' },
	{ label: __('Flip In Y', 'animate-support'), value: 'animate__animated animate__flipInY' },
	// Specials
	{ label: __('Jack In The Box', 'animate-support'), value: 'animate__animated animate__jackInTheBox' },
	{ label: __('Roll In', 'animate-support'), value: 'animate__animated animate__rollIn' },
	{ label: __('Light Speed In Right', 'animate-support'), value: 'animate__animated animate__lightSpeedInRight' },
];

const SPEED_OPTIONS = [
	{ label: __('Normal (1s)', 'animate-support'), value: '' },
	{ label: __('Faster (500ms)', 'animate-support'), value: 'animate__faster' },
	{ label: __('Fast (800ms)', 'animate-support'), value: 'animate__fast' },
	{ label: __('Slow (2s)', 'animate-support'), value: 'animate__slow' },
	{ label: __('Slower (3s)', 'animate-support'), value: 'animate__slower' },
];

function addAnimationAttributes(settings) {
	if (!hasBlockSupport(settings, 'animation')) {
		return settings;
	}

	return {
		...settings,
		attributes: {
			...settings.attributes,
			animationName: {
				type: 'string',
				default: '',
			},
			animationSpeed: {
				type: 'string',
				default: '',
			},
		},
	};
}

addFilter(
	'blocks.registerBlockType',
	'animate-support/add-attributes',
	addAnimationAttributes
	// Default priority 10 — runs after addAnimationSupportToCoreBlocks at 5.
);

// src/index.js (continued)
const withAnimationControls = createHigherOrderComponent(
	(BlockEdit) => (props) => {
		const { name, attributes, setAttributes, clientId } = props;

		if (!hasBlockSupport(name, 'animation')) {
			return <BlockEdit {...props} />;
		}

		const { animationName, animationSpeed } = attributes;

		// ── Live preview in the editor ─────────────────────────────────────
		useEffect( () => {
		    if ( ! animationName ) {
		        return;
		    }

		    // Find the block's wrapper element in the editor canvas by its
		    // data-block attribute, which Gutenberg sets to the block's clientId.
		    const blockEl = document.querySelector(
		        `[data-block="${ clientId }"]`
		    );

		    if ( ! blockEl ) {
		        return;
		    }

		    // Remove any leftover animate__animated from a previous preview
		    // before starting fresh.
		    blockEl.classList.remove( 'animate__animated' );

		    // A brief rAF ensures the class removal is painted before we
		    // re-add it, giving the browser a clean animation start.
		    const raf = requestAnimationFrame( () => {
		        blockEl.classList.add( 'animate__animated' );

		        const cleanup = () => {
		            blockEl.classList.remove( 'animate__animated' );
		            blockEl.removeEventListener( 'animationend', cleanup );
		        };

		        blockEl.addEventListener( 'animationend', cleanup, { once: true } );
		    } );

		    return () => cancelAnimationFrame( raf );
		}, [ animationName, animationSpeed, clientId ] );

		return (
			<>
				<BlockEdit {...props} />
				<InspectorControls group="styles">
					<PanelBody
						title={__('Animation', 'animate-support')}
						initialOpen={false}
					>
						<SelectControl
							label={__('Animation', 'animate-support')}
							value={animationName}
							options={ANIMATION_OPTIONS}
							onChange={(value) =>
								setAttributes({ animationName: value })
							}
							__nextHasNoMarginBottom
						/>
						{animationName && (
							<SelectControl
								label={__('Speed', 'animate-support')}
								value={animationSpeed}
								options={SPEED_OPTIONS}
								onChange={(value) =>
									setAttributes({ animationSpeed: value })
								}
								__nextHasNoMarginBottom
							/>
						)}
					</PanelBody>
				</InspectorControls>
			</>
		);
	},
	'withAnimationControls'
);

addFilter(
	'editor.BlockEdit',
	'animate-support/with-controls',
	withAnimationControls
);

// src/index.js (continued)

const withAnimationClassName = createHigherOrderComponent(
	(BlockListBlock) => (props) => {
		const { name, attributes } = props;

		if (!hasBlockSupport(name, 'animation')) {
			return <BlockListBlock {...props} />;
		}

		const { animationName, animationSpeed } = attributes;

		if (!animationName) {
			return <BlockListBlock {...props} />;
		}

		const extraClass = [
			animationName,
			animationSpeed,
		].filter(Boolean).join(' ');

		return (
			<BlockListBlock
				{...props}
				className={`${props.className || ''} ${extraClass}`.trim()}
			/>
		);
	},
	'withAnimationClassName'
);

addFilter(
	'editor.BlockListBlock',
	'animate-support/block-list-block',
	withAnimationClassName
);

// src/index.js (continued)
// src/index.js (continued)

function applyAnimationExtraProps( extraProps, blockType, attributes ) {
    if ( ! hasBlockSupport( blockType, 'animation' ) ) {
        return extraProps;
    }

    const { animationName, animationSpeed } = attributes;

    if ( ! animationName ) {
        return extraProps;
    }

    // Build the class list — animation name + optional speed.
    const extraClass = [ animationName, animationSpeed ]
        .filter( Boolean )
        .join( ' ' );

    // Strip animate__animated from any existing className — it must never
    // be in the saved markup or the IntersectionObserver will find nothing.
    const existingClass = ( extraProps.className || '' )
        .split( ' ' )
        .filter( ( cls ) => cls !== 'animate__animated' )
        .join( ' ' );

    return {
        ...extraProps,
        className: [ existingClass, extraClass ]
            .filter( Boolean )
            .join( ' ' ),
        // data-animate tells the front-end observer this element is ready
        // to be triggered. Using a data attribute avoids any dependency on
        // the presence or absence of animate__animated in the class list.
        'data-animate': 'true',
    };
}

addFilter(
    'blocks.getSaveContent.extraProps',
    'animate-support/save-props',
    applyAnimationExtraProps
);

// src/index.js (continued — add before the other filters)
const SUPPORTED_CORE_BLOCKS = [
    'core/paragraph',
    'core/heading',
    'core/image',
    'core/group',
    'core/cover',
    'core/columns',
    'core/column',
    'core/buttons',
    'core/button',
    'core/quote',
    'core/separator',
	'core/media-text',
];

function addAnimationSupportToCoreBlocks( settings, name ) {
    if ( ! SUPPORTED_CORE_BLOCKS.includes( name ) ) {
        return settings;
    }

    return {
        ...settings,
        supports: {
            ...settings.supports,
            animation: true,
        },
    };
}

addFilter(
    'blocks.registerBlockType',
    'animate-support/add-to-core-blocks',
    addAnimationSupportToCoreBlocks,
    5   // Priority 5 — runs before the attribute filter at priority 10
);