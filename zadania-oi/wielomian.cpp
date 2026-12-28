// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dzielimy wspolczynniki na parzyste i nieparzyste: W(x) = E(x^2) + x*O(x^2).
// 2. Punkty x = q^i powtarzaja sie co n (bo q^n = 1), a x^2 = (q^2)^i co n/2, bo
//    (q^2)^(n/2) = 1. Trzeba wiec policzyc E i O tylko w n/2 punktach - jak w szybkiej
//    transformacie Fouriera. Nie potrzeba wlasnosci q^(n/2) = -1.
// 3. Laczenie: W_i = E_(i mod n/2) + q^i * O_(i mod n/2). Razem O(n log n).
// 4. Wersja iteracyjna: wspolczynniki w kolejnosci odwroconych bitow i tablica poteg q.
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

void solve(){
    int n=rd();
    unsigned m=rd(),q=rd();
    vector<unsigned> a(n),pw(n);
    for(auto &x:a) x=rd()%m;
    pw[0]=1%m;
    for(int i=1;i<n;i++) pw[i]=(ull)pw[i-1]*q%m;
    // kolejnosc odwroconych bitow
    for(int i=1,j=0;i<n;i++){
        int b=n/2;
        for(;j&b;b/=2) j^=b;
        j^=b;
        if(i<j) swap(a[i],a[j]);
    }
    for(int h=1;h<n;h*=2){ // scalanie blokow dlugosci h
        int step=n/(2*h);
        for(int b=0;b<n;b+=2*h)
            for(int i=0;i<h;i++){
                unsigned x=a[b+i],y=a[b+i+h];
                a[b+i]=(x+(ull)pw[i*step]*y)%m;
                a[b+i+h]=(x+(ull)pw[(i+h)*step]*y)%m;
            }
    }
    ll s=0;
    for(unsigned x:a) s+=x;
    cout<<s%m<<endl;
    for(int i=1;i<=n;i++) cout<<a[i%n]<<(i<n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
