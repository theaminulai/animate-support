// src/index.js
import { InspectorControls } from '@wordpress/block-editor';
import { hasBlockSupport } from '@wordpress/blocks';
import { PanelBody, SelectControl } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { useEffect } from '@wordpress/element';
import { addFilter } from '@wordpress/hooks';
import { __ } from '@wordpress/i18n';


const ANIMATION_OPTIONS = [
	{ label: __('— None —', 'animate-support'), value: '' },
	// Attention seekers
	{ label: __('Bounce', 'animate-support'), value: 'animate__bounce' },
	{ label: __('Flash', 'animate-support'), value: 'animate__flash' },
	{ label: __('Pulse', 'animate-support'), value: 'animate__pulse' },
	{ label: __('Rubber Band', 'animate-support'), value: 'animate__rubberBand' },
	{ label: __('Shake X', 'animate-support'), value: 'animate__shakeX' },
	{ label: __('Tada', 'animate-support'), value: 'animate__tada' },
	{ label: __('Heart Beat', 'animate-support'), value: 'animate__heartBeat' },
	// Fading entrances
	{ label: __('Fade In', 'animate-support'), value: 'animate__fadeIn' },
	{ label: __('Fade In Down', 'animate-support'), value: 'animate__fadeInDown' },
	{ label: __('Fade In Left', 'animate-support'), value: 'animate__fadeInLeft' },
	{ label: __('Fade In Right', 'animate-support'), value: 'animate__fadeInRight' },
	{ label: __('Fade In Up', 'animate-support'), value: 'animate__fadeInUp' },
	// Zooming entrances
	{ label: __('Zoom In', 'animate-support'), value: 'animate__zoomIn' },
	{ label: __('Zoom In Down', 'animate-support'), value: 'animate__zoomInDown' },
	{ label: __('Zoom In Up', 'animate-support'), value: 'animate__zoomInUp' },
	// Sliding entrances
	{ label: __('Slide In Down', 'animate-support'), value: 'animate__slideInDown' },
	{ label: __('Slide In Left', 'animate-support'), value: 'animate__slideInLeft' },
	{ label: __('Slide In Right', 'animate-support'), value: 'animate__slideInRight' },
	{ label: __('Slide In Up', 'animate-support'), value: 'animate__slideInUp' },
	// Back entrances
	{ label: __('Back In Down', 'animate-support'), value: 'animate__backInDown' },
	{ label: __('Back In Left', 'animate-support'), value: 'animate__backInLeft' },
	{ label: __('Back In Right', 'animate-support'), value: 'animate__backInRight' },
	{ label: __('Back In Up', 'animate-support'), value: 'animate__backInUp' },
	// Rotating / flipping
	{ label: __('Rotate In', 'animate-support'), value: 'animate__rotateIn' },
	{ label: __('Flip In X', 'animate-support'), value: 'animate__flipInX' },
	{ label: __('Flip In Y', 'animate-support'), value: 'animate__flipInY' },
	// Specials
	{ label: __('Jack In The Box', 'animate-support'), value: 'animate__jackInTheBox' },
	{ label: __('Roll In', 'animate-support'), value: 'animate__rollIn' },
	{ label: __('Light Speed In Right', 'animate-support'), value: 'animate__lightSpeedInRight' },
];

const SPEED_OPTIONS = [
	{ label: __('Normal (1s)', 'animate-support'), value: '' },
	{ label: __('Faster (500ms)', 'animate-support'), value: 'animate__faster' },
	{ label: __('Fast (800ms)', 'animate-support'), value: 'animate__fast' },
	{ label: __('Slow (2s)', 'animate-support'), value: 'animate__slow' },
	{ label: __('Slower (3s)', 'animate-support'), value: 'animate__slower' },
];

/**
 * Add animation attribute definitions to supported block settings.
 *
 * @param {Object} settings Block registration settings.
 * @return {Object} Updated settings with animation attributes.
 */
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
/**
 * Wrap the block editor to expose animation controls in the inspector and
 * synchronize selected animation classes into the editor canvas.
 *
 * @param {Function} BlockEdit Original block edit component.
 * @return {Function} Enhanced block edit component.
 */
const withAnimationControls = createHigherOrderComponent(
	(BlockEdit) => (props) => {
		const { name, attributes, setAttributes, clientId } = props;

		if (!hasBlockSupport(name, 'animation')) {
			return <BlockEdit {...props} />;
		}

		const { animationName, animationSpeed } = attributes;

		useEffect(() => {
			if (!animationName) {
				return;
			}

			const editorIframe = document.querySelector(
				'iframe[name="editor-canvas"]'
			);

			const editorDocument =
				editorIframe?.contentDocument ||
				editorIframe?.contentWindow?.document ||
				document;

			const blockEl = editorDocument.querySelector(
				`[data-block="${clientId}"]`
			);

			if (!blockEl) {
				return;
			}

			// Remove previous animation classes
			blockEl.classList.remove(
				'animate__animated',
				...ANIMATION_OPTIONS.map((item) => item.value).filter(Boolean),
				...SPEED_OPTIONS.map((item) => item.value).filter(Boolean)
			);

			const raf = requestAnimationFrame(() => {
				// Restart animation
				void blockEl.offsetWidth;

				// Add animation base class
				blockEl.classList.add('animate__animated');

				// Add selected animation
				blockEl.classList.add(animationName);

				// Add speed class if selected
				if (animationSpeed) {
					blockEl.classList.add(animationSpeed);
				}
			});

			return () => cancelAnimationFrame(raf);
		}, [animationName, animationSpeed]);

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
/**
 * Add the animation-related front-end attributes to saved block markup.
 *
 * @param {Object} extraProps Existing save element props.
 * @param {Object} blockType Block type registration.
 * @param {Object} attributes Block attributes.
 * @return {Object} Merged save props.
 */
function applyAnimationExtraProps(extraProps, blockType, attributes) {
	if (!hasBlockSupport(blockType, 'animation')) {
		return extraProps;
	}

	const { animationName, animationSpeed } = attributes;

	if (!animationName) {
		return extraProps;
	}

	// Build the class list — animation name + optional speed.
	const extraClass = [
		'animate__animated',
		animationSpeed
	]
		.filter(Boolean)
		.join(' ');

	return {
		...extraProps,
		className: [
			extraProps.className,
			extraClass,
		]
			.filter(Boolean)
			.join(' '),
		'data-animate-name': animationName,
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

/**
 * Enable animation support for the plugin's supported core blocks.
 *
 * @param {Object} settings Block registration settings.
 * @param {string} name Block name.
 * @return {Object} Updated settings when the block is supported.
 */
function addAnimationSupportToCoreBlocks(settings, name) {
	if (!SUPPORTED_CORE_BLOCKS.includes(name)) {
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