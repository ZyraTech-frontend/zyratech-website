import React from 'react';
import { CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useScrollAnimation } from '../../../hooks/useScrollAnimation';
import { ABOUT_PICTURES } from '../../../utils/aboutPage';

const Milestones = ({ data }) => {
	const titleAnimation = useScrollAnimation({ type: 'slideUp', delay: 0 });
	const leftAnimation = useScrollAnimation({ type: 'slideLeft', delay: 0.05 });
	const rightAnimation = useScrollAnimation({ type: 'slideRight', delay: 0.1 });

	return (
		<section className="overflow-x-clip py-16 bg-white">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

					{/* Left - text list */}
					<motion.div
						ref={leftAnimation.ref}
						initial={leftAnimation.initial}
						animate={leftAnimation.animate}
						variants={leftAnimation.variants}
						transition={leftAnimation.transition}
						className="lg:col-span-7"
					>
						<motion.h2
							ref={titleAnimation.ref}
							initial={titleAnimation.initial}
							animate={titleAnimation.animate}
							variants={titleAnimation.variants}
							transition={titleAnimation.transition}
							className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-black mb-6"
						>
							{data.title}
						</motion.h2>

						<ul className="space-y-8">
							{data.items.map((milestone, index) => (
								<li key={index} className="flex gap-4">
									<CheckCircle className="mt-1 shrink-0 text-[#004fa2]" size={22} aria-hidden="true" />
									<div className="min-w-0">
										<h3 className="font-semibold text-black">{milestone.title}</h3>
										<p className="text-gray-600">{milestone.text}</p>
									</div>
								</li>
							))}
						</ul>
					</motion.div>

					{/* Right - image with brown offset */}
					<motion.div
						ref={rightAnimation.ref}
						initial={rightAnimation.initial}
						animate={rightAnimation.animate}
						variants={rightAnimation.variants}
						transition={rightAnimation.transition}
						className="lg:col-span-5 flex justify-center lg:justify-end"
					>
						<div className="relative w-full max-w-md">
							<div className="absolute -right-6 top-8 w-6 bg-[#004fa2] h-48 hidden md:block" />
							<div className="rounded-lg overflow-hidden shadow-lg border border-gray-100">
								<img loading="lazy" decoding="async" src={data.imageUrl || ABOUT_PICTURES.milestones} alt="ZyraTech Milestone" className="w-full h-96 object-cover object-top" />
							</div>
						</div>
					</motion.div>

				</div>
			</div>
		</section>
	);
};

export default Milestones;

