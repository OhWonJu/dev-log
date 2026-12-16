"use client";

import {
  AnimationProps,
  motion,
  MotionProps,
  MotionValue,
  useAnimationControls,
} from "framer-motion";
import { ReactNode, useEffect } from "react";

type MotionTag = keyof typeof motion & keyof React.JSX.IntrinsicElements;

interface AnimateBoxProps extends AnimationProps, MotionProps {
  as?: MotionTag;
  className?: string;
  motionValue?: MotionValue<number>;
  useTransition?: boolean;
  children: ReactNode;
}

const AnimatedBox = ({
  as = "div",
  className,
  motionValue,
  useTransition,
  children,
  ...props
}: AnimateBoxProps) => {
  // 태그별 motion 컴포넌트 유니온 타입이 너무 커져 TS 가 계산하지 못하므로 div 타입으로 고정
  const Container = motion[as] as typeof motion.div;

  const controls = useAnimationControls();

  useEffect(() => {
    if (!motionValue) return;

    const update = (progress: number) => {
      if (progress === 1) {
        controls.start("animate");
      } else {
        controls.start("exit");
      }
    };

    const unsubscribe = motionValue.on("change", update);

    // cleanup 함수에서 스크롤 이벤트 구독 해제
    return () => unsubscribe();
  }, [motionValue, controls]);

  return (
    <Container
      className={className}
      initial="initial"
      animate={controls}
      {...props}
    >
      {children}
    </Container>
  );
};

export default AnimatedBox;
