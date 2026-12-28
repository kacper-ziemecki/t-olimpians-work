// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Fragment slupkow da sie wyrownac do wysokosci >=k dokladnie wtedy, gdy jego srednia jest >=k.
// 2. Niech S[i] = suma x_1..x_i - i*k. Szukamy najdalszej pary j<i, dla ktorej S[i]>=S[j].
// 3. Lewym koncem warto byc tylko ostro malejacym minimom prefiksowym S - trzymamy je na stosie.
// 4. Idac z i od prawej zdejmujemy ze stosu kazde j z S[j]<=S[i]: dla mniejszych i wynik z tym j bylby krotszy.
// 5. Jedno pytanie kosztuje O(n).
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

// szybkie wczytywanie nieujemnych liczb calkowitych
template<class T=int> T rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g();
    T x=0;
    while(c!=-1 && (c<'0' || c>'9')) c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return x;
}

const int N=1000005;
ll p[N];
int st[N];

void solve(){
    int n=rd(),m=rd();
    for(int i=1;i<=n;i++) p[i]=p[i-1]+rd();
    while(m--){
        ll k=rd();
        auto S=[&](int i){ return p[i]-i*k; };
        int top=0,res=0;
        for(int i=0;i<=n;i++) if(!top || S(i)<S(st[top-1])) st[top++]=i;
        for(int i=n;i>0;i--)
            while(top && S(st[top-1])<=S(i)) res=max(res,i-st[--top]);
        cout<<res<<(m?' ':'\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
