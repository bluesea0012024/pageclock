// index.js
Page({
  data: {
    hours: '00',
    minutes: '00',
    seconds: '00',
    nextHours: '00',
    nextMinutes: '00',
    nextSeconds: '00',
    dateString: '',
    hoursFlipping: false,
    minutesFlipping: false,
    secondsFlipping: false,
    timer: null
  },

  onLoad() {
    this.updateClock();
    this.startTimer();
  },

  onUnload() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
    }
  },

  onShow() {
    this.updateClock();
    if (!this.data.timer) {
      this.startTimer();
    }
  },

  onHide() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.setData({
        timer: null
      });
    }
  },

  startTimer() {
    const timer = setInterval(() => {
      this.updateClock();
    }, 1000);
    
    this.setData({
      timer: timer
    });
  },

  updateClock() {
    const now = new Date();
    const hours = this.formatTime(now.getHours());
    const minutes = this.formatTime(now.getMinutes());
    const seconds = this.formatTime(now.getSeconds());
    const dateString = this.formatDate(now);

    // 检查是否需要翻页动画
    const needHourFlip = hours !== this.data.hours;
    const needMinuteFlip = minutes !== this.data.minutes;
    const needSecondFlip = seconds !== this.data.seconds;

    // 设置下一个数值
    if (needHourFlip) {
      this.setData({
        nextHours: hours
      });
    }
    if (needMinuteFlip) {
      this.setData({
        nextMinutes: minutes
      });
    }
    if (needSecondFlip) {
      this.setData({
        nextSeconds: seconds
      });
    }

    // 触发翻页动画
    if (needHourFlip || needMinuteFlip || needSecondFlip) {
      this.setData({
        hoursFlipping: needHourFlip,
        minutesFlipping: needMinuteFlip,
        secondsFlipping: needSecondFlip
      });

      // 300ms后更新显示的数值并结束动画
      setTimeout(() => {
        const updateData = {
          hoursFlipping: false,
          minutesFlipping: false,
          secondsFlipping: false,
          dateString: dateString
        };

        if (needHourFlip) {
          updateData.hours = hours;
        }
        if (needMinuteFlip) {
          updateData.minutes = minutes;
        }
        if (needSecondFlip) {
          updateData.seconds = seconds;
        }

        this.setData(updateData);
      }, 300);
    } else {
      // 如果没有数字变化，只更新日期
      this.setData({
        dateString: dateString
      });
    }
  },

  formatTime(time) {
    return time < 10 ? `0${time}` : `${time}`;
  },

  formatDate(date) {
    const year = date.getFullYear();
    const month = this.formatTime(date.getMonth() + 1);
    const day = this.formatTime(date.getDate());
    return `${year}-${month}-${day}`;
  }
});