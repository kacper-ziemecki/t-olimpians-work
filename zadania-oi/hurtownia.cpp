// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zachlannie: przyjmujemy kazde zamowienie, na ktore starcza towaru.
// 2. Gdy nie starcza, a najwieksze przyjete zamowienie jest wieksze od obecnego, zamieniamy je na obecne:
//    liczba przyjetych sie nie zmienia, a w magazynie zostaje wiecej.
// 3. Przyjete zamowienia trzymamy w kolejce priorytetowej.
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
typedef pair<int,int> pii;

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
    vector<int> a(n),b(n);
    for(int& x:a) x=rd();
    for(int& x:b) x=rd();
    priority_queue<pii> q;
    vector<bool> ok(n);
    ll stock=0;
    for(int i=0;i<n;i++){
        stock+=a[i];
        if(b[i]>stock && !q.empty() && q.top().first>b[i]){
            // rezygnujemy z najwiekszego zamowienia
            stock+=q.top().first;
            ok[q.top().second]=false;
            q.pop();
        }
        if(b[i]<=stock){
            stock-=b[i];
            ok[i]=true;
            q.push({b[i],i});
        }
    }
    cout<<q.size()<<'\n';
    const char* sep="";
    for(int i=0;i<n;i++) if(ok[i]) cout<<sep<<i+1, sep=" ";
    cout<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
