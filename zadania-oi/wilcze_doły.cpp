// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Deske najlepiej polozyc na d kolejnych dolach o najwiekszej sumie. Fragment [l,r] jest dobry, gdy
//    suma(l,r) - (najwieksza suma d kolejnych w srodku) <= p.
// 2. Krotszy fragment dobrego fragmentu tez jest dobry, wiec wystarcza dwa wskazniki.
// 3. Najwieksza sume d kolejnych dolow w oknie daje kolejka monotoniczna. O(n).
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
ll rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    ll x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

ll s[2000005];
int q[2000005];

void solve(){
    int n=rd();
    ll p=rd();
    int d=rd();
    for(int i=1;i<=n;i++) s[i]=s[i-1]+rd();
    auto f=[&](int i){ return s[i]-s[i-d]; };  // suma d dolow konczacych sie w i
    int res=d,b=0,e=0,l=0;                     // okno to doly l+1..r, w kolejce konce desek
    for(int r=d;r<=n;r++){
        while(b<e && f(q[e-1])<=f(r)) e--;
        q[e++]=r;
        while(s[r]-s[l]-f(q[b])>p){
            l++;
            while(q[b]-d<l) b++;
        }
        res=max(res,r-l);
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
