// index.js
Page({
  data: {
    mode: 'clock', // 'clock' 或 'timer'
    hours: '00',
    minutes: '00',
    seconds: '00',
    nextHours: '00',
    nextMinutes: '00',
    nextSeconds: '00',
    hoursFlipping: false,
    minutesFlipping: false,
    secondsFlipping: false,
    timer: null,
    // 计时器相关
    timerSeconds: 0, // 计时器总秒数
    timerRunning: false,
    timerInterval: null,
    // 屏幕适配相关
    layoutMode: 'standard', // 'standard', 'compact', 'minimal'
    screenInfo: {},
    dynamicStyles: {}
  },

  // 屏幕适配配置
  layoutConfig: {
    breakpoints: {
      small: 600,    // rpx
      medium: 800,   // rpx
      large: 1000    // rpx
    },
    layouts: {
      standard: {
        clockCard: { width: 160, height: 200, fontSize: 96, gap: 32 },
        container: { padding: 32 },
        controls: { marginTop: 32, buttonSize: 26 },
        modeToggle: { marginBottom: 14, fontSize: 12 }
      },
      compact: {
        clockCard: { width: 144, height: 176, fontSize: 80, gap: 24 },
        container: { padding: 24 },
        controls: { marginTop: 24, buttonSize: 22 },
        modeToggle: { marginBottom: 11, fontSize: 12 }
      },
      minimal: {
        clockCard: { width: 128, height: 160, fontSize: 68, gap: 20 },
        container: { padding: 20 },
        controls: { marginTop: 20, buttonSize: 21 },
        modeToggle: { marginBottom: 11, fontSize: 12 }
      }
    }
  },

  onLoad() {
    this.initScreenAdapter();
    this.updateDisplay();
    this.startClockTimer();
  },

  onUnload() {
    this.clearAllTimers();
  },

  onShow() {
    if (this.data.mode === 'clock') {
      this.updateDisplay();
      if (!this.data.timer) {
        this.startClockTimer();
      }
    }
    
    // 检查并重新应用布局模式（处理从后台返回的情况）
    this.checkAndReapplyLayout();
  },

  onHide() {
    this.clearAllTimers();
  },

  clearAllTimers() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }
  },

  // 切换到时钟模式
  switchToClock() {
    this.clearAllTimers();
    this.setData({
      mode: 'clock'
    });
    this.updateDisplay();
    this.startClockTimer();
  },

  // 切换到计时器模式
  switchToTimer() {
    this.clearAllTimers();
    this.setData({
      mode: 'timer',
      timerRunning: false
    });
    this.updateDisplay();
  },

  // 启动时钟定时器
  startClockTimer() {
    const timer = setInterval(() => {
      if (this.data.mode === 'clock') {
        this.updateDisplay();
      }
    }, 1000);
    
    this.setData({
      timer: timer
    });
  },

  // 更新显示
  updateDisplay() {
    if (this.data.mode === 'clock') {
      this.updateClock();
    } else {
      this.updateTimer();
    }
  },

  // 更新时钟显示
  updateClock() {
    const now = new Date();
    const hours = this.formatTime(now.getHours());
    const minutes = this.formatTime(now.getMinutes());
    const seconds = this.formatTime(now.getSeconds());

    this.updateFlipAnimation(hours, minutes, seconds);
  },

  // 更新计时器显示
  updateTimer() {
    const totalSeconds = this.data.timerSeconds;
    const minutes = this.formatTime(Math.floor(totalSeconds / 60));
    const seconds = this.formatTime(totalSeconds % 60);

    this.updateFlipAnimation(minutes, seconds, '00');
  },

  // 处理翻页动画
  updateFlipAnimation(newHours, newMinutes, newSeconds) {
    const needHourFlip = newHours !== this.data.hours;
    const needMinuteFlip = newMinutes !== this.data.minutes;
    const needSecondFlip = newSeconds !== this.data.seconds && this.data.mode === 'clock';

    // 设置下一个数值
    if (needHourFlip) {
      this.setData({
        nextHours: newHours
      });
    }
    if (needMinuteFlip) {
      this.setData({
        nextMinutes: newMinutes
      });
    }
    if (needSecondFlip) {
      this.setData({
        nextSeconds: newSeconds
      });
    }

    // 触发翻页动画
    if (needHourFlip || needMinuteFlip || needSecondFlip) {
      this.setData({
        hoursFlipping: needHourFlip,
        minutesFlipping: needMinuteFlip,
        secondsFlipping: needSecondFlip
      });

      // 200ms后更新显示数值，400ms后结束动画
      setTimeout(() => {
        const updateData = {};
        
        if (needHourFlip) {
          updateData.hours = newHours;
        }
        if (needMinuteFlip) {
          updateData.minutes = newMinutes;
        }
        if (needSecondFlip) {
          updateData.seconds = newSeconds;
        }
        
        this.setData(updateData);
      }, 200);
      
      // 动画结束后清理状态
      setTimeout(() => {
        this.setData({
          hoursFlipping: false,
          minutesFlipping: false,
          secondsFlipping: false
        });
      }, 400);
    } else {
      // 直接更新显示
      this.setData({
        hours: newHours,
        minutes: newMinutes,
        seconds: newSeconds
      });
    }
  },

  // 切换计时器开始/暂停
  toggleTimer() {
    if (this.data.timerRunning) {
      // 暂停计时器
      if (this.data.timerInterval) {
        clearInterval(this.data.timerInterval);
      }
      this.setData({
        timerRunning: false,
        timerInterval: null
      });
    } else {
      // 开始计时器
      const interval = setInterval(() => {
        this.setData({
          timerSeconds: this.data.timerSeconds + 1
        });
        this.updateDisplay();
      }, 1000);
      
      this.setData({
        timerRunning: true,
        timerInterval: interval
      });
    }
  },

  // 重置计时器
  resetTimer() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval);
    }
    this.setData({
      timerSeconds: 0,
      timerRunning: false,
      timerInterval: null
    });
    this.updateDisplay();
  },

  formatTime(time) {
    return time < 10 ? `0${time}` : `${time}`;
  },

  // 初始化屏幕适配器
  initScreenAdapter() {
    try {
      // 获取设备信息
      const systemInfo = wx.getSystemInfoSync();
      const screenInfo = {
        windowWidth: systemInfo.windowWidth,
        windowHeight: systemInfo.windowHeight,
        screenWidth: systemInfo.screenWidth,
        screenHeight: systemInfo.screenHeight,
        pixelRatio: systemInfo.pixelRatio,
        safeArea: systemInfo.safeArea || {},
        statusBarHeight: systemInfo.statusBarHeight || 0
      };

      // 计算可用高度（rpx单位）
      const availableHeight = this.calculateAvailableHeight(screenInfo);
      
      // 检测布局模式
      const layoutMode = this.detectLayoutMode(availableHeight);
      
      // 更新数据
      this.setData({
        screenInfo: screenInfo,
        layoutMode: layoutMode
      });

      // 应用动态样式
      this.applyDynamicStyles();

      console.log('屏幕适配初始化完成:', {
        screenInfo,
        availableHeight,
        layoutMode
      });

    } catch (error) {
      console.error('屏幕适配初始化失败:', error);
      // 使用默认的紧凑模式作为后备方案
      this.setData({
        layoutMode: 'compact'
      });
    }
  },

  // 计算可用高度
  calculateAvailableHeight(screenInfo) {
    // 将px转换为rpx (750rpx = 屏幕宽度px)
    const pxToRpx = 750 / screenInfo.windowWidth;
    
    // 计算可用高度，考虑状态栏和安全区域
    let availableHeight = screenInfo.windowHeight;
    
    // 减去状态栏高度
    if (screenInfo.statusBarHeight) {
      availableHeight -= screenInfo.statusBarHeight;
    }
    
    // 转换为rpx
    return availableHeight * pxToRpx;
  },

  // 检测布局模式
  detectLayoutMode(availableHeight) {
    const { breakpoints } = this.layoutConfig;
    
    if (availableHeight < breakpoints.small) {
      return 'minimal';
    } else if (availableHeight < breakpoints.medium) {
      return 'compact';
    } else {
      return 'standard';
    }
  },

  // 获取当前布局配置
  getCurrentLayoutConfig() {
    const { layoutMode } = this.data;
    return this.layoutConfig.layouts[layoutMode] || this.layoutConfig.layouts.compact;
  },

  // 计算动态样式
  calculateDynamicStyles() {
    const layoutConfig = this.getCurrentLayoutConfig();
    const { layoutMode } = this.data;
    
    // 检查缓存
    if (this.styleCache && this.styleCache[layoutMode]) {
      return this.styleCache[layoutMode];
    }

    const styles = {
      

      
      // 模式切换按钮字体样式
      toggleBtn: {
        fontSize: `${layoutConfig.modeToggle.fontSize}rpx`
      },
      
      // 时钟包装器样式
      clockWrapper: {
        gap: `${layoutConfig.clockCard.gap}rpx`
      },
      
      // 翻页卡片样式
      flipCard: {
        width: `${layoutConfig.clockCard.width}rpx`,
        height: `${layoutConfig.clockCard.height}rpx`
      },
      
      // 数字样式
      number: {
        fontSize: `${layoutConfig.clockCard.fontSize}rpx`,
        lineHeight: `${layoutConfig.clockCard.fontSize}rpx`
      },
      
      // 控制按钮样式
      controls: {
        marginTop: `${layoutConfig.controls.marginTop}rpx`
      },
      
      controlBtn: {
        fontSize: `${layoutConfig.controls.buttonSize}rpx`
      }
    };

    // 缓存样式
    if (!this.styleCache) {
      this.styleCache = {};
    }
    this.styleCache[layoutMode] = styles;

    return styles;
  },

  // 应用动态样式
  applyDynamicStyles() {
    const styles = this.calculateDynamicStyles();
    
    this.setData({
      dynamicStyles: styles
    });

    console.log('应用动态样式:', {
      layoutMode: this.data.layoutMode,
      styles
    });
  },

  // 更新布局模式
  updateLayoutMode(newMode) {
    if (newMode !== this.data.layoutMode) {
      this.setData({
        layoutMode: newMode
      });
      
      // 重新计算并应用样式
      this.applyDynamicStyles();
      
      console.log('布局模式已更新:', newMode);
    }
  },

  // 清除样式缓存
  clearStyleCache() {
    this.styleCache = {};
  },

  // 检查并重新应用布局模式
  checkAndReapplyLayout() {
    try {
      // 重新获取屏幕信息（处理设备旋转等情况）
      const systemInfo = wx.getSystemInfoSync();
      const screenInfo = {
        windowWidth: systemInfo.windowWidth,
        windowHeight: systemInfo.windowHeight,
        screenWidth: systemInfo.screenWidth,
        screenHeight: systemInfo.screenHeight,
        pixelRatio: systemInfo.pixelRatio,
        safeArea: systemInfo.safeArea || {},
        statusBarHeight: systemInfo.statusBarHeight || 0
      };

      // 计算新的可用高度
      const availableHeight = this.calculateAvailableHeight(screenInfo);
      const newLayoutMode = this.detectLayoutMode(availableHeight);

      // 检查是否需要更新布局模式
      if (newLayoutMode !== this.data.layoutMode) {
        console.log('检测到屏幕变化，更新布局模式:', {
          from: this.data.layoutMode,
          to: newLayoutMode,
          availableHeight
        });

        this.setData({
          screenInfo: screenInfo,
          layoutMode: newLayoutMode
        });

        // 清除缓存并重新应用样式
        this.clearStyleCache();
        this.applyDynamicStyles();
      }
    } catch (error) {
      console.error('重新应用布局失败:', error);
    }
  }
});