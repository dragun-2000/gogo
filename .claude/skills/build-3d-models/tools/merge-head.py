"""Thay đầu thân bằng đầu dựng riêng, gộp chung một lưới một ảnh: merge-head.py THAN DAU. Đọc và ghi khoi/THAN-luoi.npz (bản trước khi ghép giữ ở THAN-goc.npz).
config.json[THAN].ghep: {bo: [[x,y],[nx,ny]] bỏ phần thân phía pháp tuyến, cat: [[x,y],[nx,ny]] giữ phần đầu phía pháp tuyến, co: tỉ lệ, xoay: độ, noi: [x,y] chỗ đặt điểm cắt lên thân, thêm z nếu cổ lệch}"""
import sys,json,os,shutil,numpy as np
T,D=sys.argv[1:3];C=json.load(open('config.json',encoding='utf8'))[T]['ghep'];g=f'khoi/{T}-goc.npz'
if not os.path.exists(g):shutil.copy(f'khoi/{T}-luoi.npz',g)
a=np.load(g);b=np.load(f'khoi/{D}-luoi.npz')
def giu(z,m,s):
    (p,n)=np.array(m,float);k=((z['P'][:,:2]-p)@n)*s>=0;F=z['F'][k[z['F']].all(1)];i,F=np.unique(F,return_inverse=True);return z['P'][i],z['N'][i],z['U'][i],F.reshape(-1,3)
A,B=giu(a,C['bo'],-1),giu(b,C['cat'],1);t=np.radians(C.get('xoay',0));R=np.array([[np.cos(t),-np.sin(t),0],[np.sin(t),np.cos(t),0],[0,0,1]])
P=(B[0]-[*C['cat'][0],0])@R.T*C['co']+[*C['noi'],0][:3];ia,ib=a['img'],b['img'];h=max(len(ia),len(ib));w=ia.shape[1]+ib.shape[1];I=np.zeros((h,w,3),np.uint8);I[:len(ia),:ia.shape[1]]=ia;I[:len(ib),ia.shape[1]:]=ib
U=np.r_[A[2]*[ia.shape[1]/w,len(ia)/h],B[2]*[ib.shape[1]/w,len(ib)/h]+[ia.shape[1]/w,0]]
np.savez(f'khoi/{T}-luoi.npz',P=np.r_[A[0],P],N=np.r_[A[1],B[1]@R.T],U=U,F=np.r_[A[3],B[3]+len(A[0])],img=I);print(T,'+',D,'đỉnh',len(U),'mặt',len(A[3])+len(B[3]),'ảnh',w,h)
