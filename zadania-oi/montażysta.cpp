// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wybrany zbior filmow da sie zmontowac wtedy, gdy dziala kolejnosc wedlug terminow.
// 2. Algorytm Moore'a-Hodgsona: bierzemy filmy wedlug terminow, a gdy suma czasow przekroczy termin,
//    wyrzucamy najdluzszy z wzietych (kolejka priorytetowa). Liczba filmow jest wtedy najwieksza.
// 3. Plan: zostawione filmy montujemy jeden za drugim w kolejnosci terminow.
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
    vector<array<int,3>> a(n);               // termin, czas, numer
    for(int i=0;i<n;i++){
        a[i][1]=rd();
        a[i][0]=rd();
        a[i][2]=i+1;
    }
    sort(a.begin(),a.end());
    priority_queue<pii> q;                   // wziete filmy: (czas, pozycja)
    vector<bool> in(n,true);
    ll s=0;
    for(int i=0;i<n;i++){
        q.push({a[i][1],i});
        s+=a[i][1];
        if(s>a[i][0]){
            s-=q.top().first;
            in[q.top().second]=false;
            q.pop();
        }
    }
    cout << q.size() << '\n';
    ll day=1;
    for(int i=0;i<n;i++)
        if(in[i]){
            cout << a[i][2] << ' ' << day << '\n';
            day+=a[i][1];
        }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
