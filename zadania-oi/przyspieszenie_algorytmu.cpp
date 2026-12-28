// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. W rekurencji pojawiaja sie tylko najdluzsze fragmenty majace dokladnie k roznych liczb;
//    dla ustalonego k fragment jest wyznaczony przez swoj poczatek i.
// 2. Fragment (k,i) jest opisany przez: fragment (k-1,i), najdluzszy sufiks z k-1 roznymi liczbami
//    (tez pewien fragment (k-1,j)) oraz liczbe, ktora wypada z prefiksu (pilnuje rownosci zbiorow).
// 3. Hash fragmentu (k,i) liczymy z hashy tych dwoch fragmentow i tej liczby.
// 4. Konce fragmentow oraz j sa niemalejace wzgledem i, wiec kazdy poziom to dwa wskazniki: razem O(100*n).
// 5. F(x,y)=1, gdy calosci maja tyle samo roznych liczb i rowne hashe.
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

typedef unsigned long long ull;

// szybkie wczytywanie liczb calkowitych
inline int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && c!='-' && (c<'0' || c>'9')) c=g();
    if(c=='-') neg=true, c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

const int N=100005;
int x[N],R[N];
ull H[N];

// miesza trzy wartosci w jeden hash
inline ull mix(ull a,ull b,ull c){
    ull h=(a*0x9E3779B97F4A7C15ULL)^((b+c)*0xC2B2AE3D27D4EB4FULL);
    return h^(h>>31);
}

pair<int,ull> calc(int n){
    int K=0,m=n;                   // K - liczba roznych, m - ile poczatkow ma fragment na danym poziomie
    vector<int> cnt(101);
    for(int i=0;i<n;i++){
        x[i]=rd();
        if(!cnt[x[i]]++) K++;
    }
    for(int i=n-1;i>=0;i--){       // poziom 1: bloki rownych liczb
        R[i]=(i+1<n && x[i+1]==x[i]) ? R[i+1] : i;
        H[i]=mix(x[i],x[i],12345);
    }
    for(int k=2;k<=K;k++){
        fill(cnt.begin(),cnt.end(),0);
        int r=-1,dist=0,j=0;
        for(int i=0;i<m;i++){
            int q=R[i]+1;          // pierwsza liczba spoza prefiksu
            if(q>=n){ m=i; break; }
            while(r+1<n && (cnt[x[r+1]] || dist<k)) dist+=!cnt[x[r+1]], cnt[x[++r]]++;
            j=max(j,i+1);
            while(R[j]<r) j++;     // poczatek najdluzszego sufiksu z k-1 liczbami
            H[i]=mix(H[i],H[j],x[q]);
            R[i]=r;
            dist-=!--cnt[x[i]];
        }
    }
    return {K,H[0]};
}

void solve(){
    int t=rd();
    while(t--){
        int n=rd(),m=rd();
        auto a=calc(n);
        auto b=calc(m);
        cout<<(a==b)<<'\n';
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
