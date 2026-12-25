// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najwieksza krotnosc k to najwiekszy wykladnik w rozkladzie N. Jesli ma go c liczb pierwszych,
//    to najdzielniejsze dzielniki sa iloczynami niepustych podzbiorow tych liczb: jest ich 2^c-1.
// 2. Usuwamy z kazdego a_i czynniki do 10^6. Zostaje 1, p, p^2 albo p*q (p,q>10^6).
// 3. p^2 poznajemy po pierwiastku, p testem Millera-Rabina.
// 4. p*q probujemy rozlozyc przez NWD z innymi resztami. Jesli sie nie da, to p i q wystepuja tylko w kopiach
//    tej samej liczby, wiec oba maja wykladnik rowny liczbie kopii - rozklad nie jest potrzebny.
// 5. Podzielnosc przez nieparzyste p szybko: x*p^(-1) mod 2^64 <= (2^64-1)/p (i jest to od razu iloraz).
// 6. 2^c-1 liczymy na duzych liczbach.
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
typedef unsigned long long ull;

typedef long double ld;

ull mul(ull a,ull b,ull m){
    ull q=(ld)a*b/m;
    ll r=(ll)(a*b-q*m)%(ll)m;
    return r<0 ? r+m : r;
}

bool isPrime(ull n){
    ull d=n-1;
    int s=0;
    while(d%2==0) d/=2, s++;
    for(ull a:{2,3,5,7,11,13,17,19,23,29,31,37}){
        ull x=1,b=a;
        for(ull e=d;e;e/=2,b=mul(b,b,n)) if(e&1) x=mul(x,b,n);
        bool ok=x==1 || x==n-1;
        for(int i=1;i<s && !ok;i++) x=mul(x,x,n), ok=x==n-1;
        if(!ok) return false;
    }
    return true;
}

void solve(){
    int n;
    cin>>n;
    vector<ull> a(n);
    for(auto& x:a) cin>>x;
    vector<int> e;                        // wykladniki kolejnych liczb pierwszych
    const int M=1000000;
    vector<bool> comp(M+1);
    int two=0;
    for(auto& x:a) while(x%2==0) x/=2, two++;
    e.pb(two);
    for(int p=3;p<=M;p+=2) if(!comp[p]){
        for(ll j=(ll)p*p;j<=M;j+=2*p) comp[j]=true;
        ull inv=p,lim=~0ULL/p;
        for(int i=0;i<5;i++) inv*=2-p*inv;
        int c=0;
        for(auto& x:a) while(x*inv<=lim) x*=inv, c++;
        e.pb(c);
    }
    map<ull,int> big,pq;                  // duze liczby pierwsze i nierozlozone iloczyny
    for(ull x:a) if(x>1){
        ull s=llroundl(sqrtl((ld)x));
        if(s*s==x) big[s]+=2;
        else if(isPrime(x)) big[x]++;
        else pq[x]++;
    }
    vector<ull> cand;
    for(auto& x:big) cand.pb(x.first);
    for(auto& x:pq) cand.pb(x.first);
    for(auto& x:pq){
        ull g=1;
        for(ull y:cand) if(y!=x.first && g==1) g=__gcd(x.first,y);
        if(g>1) big[g]+=x.second, big[x.first/g]+=x.second;
        else e.pb(x.second), e.pb(x.second);
    }
    for(auto& x:big) e.pb(x.second);
    int k=*max_element(e.begin(),e.end()),c=count(e.begin(),e.end(),k);
    // 2^c-1 w systemie o podstawie 10^9
    vector<int> d={1};
    while(c--){
        int carry=0;
        for(int& x:d){
            x=2*x+carry;
            carry=x>=1000000000;
            if(carry) x-=1000000000;
        }
        if(carry) d.pb(1);
    }
    d[0]--;                               // potega dwojki nie konczy sie zerem
    cout<<k<<'\n'<<d.back();
    for(int i=(int)d.size()-2;i>=0;i--) cout<<setw(9)<<setfill('0')<<d[i];
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
