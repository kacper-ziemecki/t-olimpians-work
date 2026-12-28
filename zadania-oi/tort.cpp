// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech t = y/x bedzie nachyleniem promienia. Bok pionowy x=c wnosi do podwojonego pola miedzy nachyleniami t1, t2
//    wartosc c^2*(t2-t1), a bok poziomy y=c wartosc c^2*(1/t1-1/t2), ze znakiem zaleznym od kierunku obiegu.
// 2. Sortujemy wierzcholki po nachyleniu. Miedzy kolejnymi pole rosnie o (t2-t1)*(A + B/(t1*t2)), gdzie A, B
//    to sumy +-c^2 po aktywnych bokach pionowych i poziomych. Na wierzcholkach A i B zmieniaja sie o stale.
// 3. Szukane nachylenia maja pole narastajace rowne j*S/(k+1). Ida rosnaco, wiec wystarczy jeden przebieg,
//    a w odcinku miedzy wierzcholkami szukamy binarnie.
// 4. Roznice nachylen liczymy z liczb calkowitych, reszte w long double, zeby nie tracic dokladnosci.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef long long ll;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

typedef long double ld;

void solve(){
    int n=rd(),k=rd();
    vector<ll>x(n),y(n),dA(n),dB(n);
    for(int i=0;i<n;i++){
        x[i]=rd();
        y[i]=rd();
    }
    ll S=0; // podwojone pole ze znakiem obiegu
    for(int i=0;i<n;i++){
        int j=(i+1)%n;
        S+=x[i]*y[j]-x[j]*y[i];
    }
    int sg=S>0?1:-1;
    S*=sg;
    for(int i=0;i<n;i++){ // kazdy bok dziala miedzy nachyleniami swoich koncow
        int j=(i+1)%n;
        if(x[i]==x[j]){
            ll c=sg*x[i]*x[i];
            dA[i]+=c; dA[j]-=c;
        }
        else{
            ll c=sg*y[i]*y[i];
            dB[i]+=c; dB[j]-=c;
        }
    }
    vector<int>ord(n);
    iota(ord.begin(),ord.end(),0);
    sort(ord.begin(),ord.end(),[&](int a,int b){ return y[a]*x[b]<y[b]*x[a]; });
    cout<<fixed<<setprecision(12);
    auto print=[&](ld t){ // punkt na okregu o nachyleniu t
        ld r=sqrtl(1+t*t);
        cout<<1/r<<" "<<t/r<<endl;
    };
    ll A=0,B=0,j=1;
    ld sum=0;
    for(int i=0;i+1<n;i++){
        int a=ord[i],b=ord[i+1];
        A+=dA[a]; B+=dB[a];
        ll num=y[b]*x[a]-y[a]*x[b];
        if(!num) continue;
        ld t=(ld)y[a]/x[a],dt=(ld)num/(x[a]*x[b]);
        auto area=[&](ld u){ return u*(A+B/(t*(t+u))); }; // podwojone pole miedzy t a t+u
        ld whole=area(dt);
        while(j<=k && (ld)(S*j)/(k+1)<=sum+whole){
            ld need=(ld)(S*j)/(k+1)-sum,l=0,r=dt;
            for(int it=0;it<50;it++){
                ld s=(l+r)/2;
                if(area(s)<need) l=s;
                else r=s;
            }
            print(t+l);
            j++;
        }
        sum+=whole;
    }
    for(;j<=k;j++) print((ld)y[ord[n-1]]/x[ord[n-1]]); // tylko przy bledach zaokraglen
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
