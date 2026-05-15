// src/frontend.js

( function () {
    // Exit if the user has requested reduced motion at the OS level.
    // Animate.css also handles this in its stylesheet, but skipping the
    // observer entirely is the cleanest approach.
    if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
        return;
    }

    // Select every element marked with data-animate="true".
    // This attribute is written by applyAnimationExtraProps and the PHP
    // apply function. It is a reliable scroll-trigger marker that does
    // not depend on the presence or absence of animate__animated in the
    // class list — which was the root cause of the observer finding zero
    // targets when animate__animated was accidentally saved to the markup.
    const targets = document.querySelectorAll( '[data-animate="true"]' );
	
    if ( ! targets.length ) {
        return;
    }

    const observer = new IntersectionObserver(
        ( entries ) => {
            entries.forEach( ( entry ) => {
                if ( ! entry.isIntersecting ) {
                    return;
                }

                // Add animate__animated to fire the keyframe animation.
                entry.target.classList.add( 'animate__animated' );

                // Remove the data attribute so the element is not
                // re-observed if the observer is re-initialised.
                entry.target.removeAttribute( 'data-animate' );

                observer.unobserve( entry.target );
            } );
        },
        { threshold: 0.1 }
    );

    targets.forEach( ( el ) => observer.observe( el ) );
} )();