// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ladny fragment ma zawsze dlugosc S = suma l_i, wiec przesuwamy okno tej dlugosci.
// 2. Pamietamy liczbe wystapien kazdego koloru i liczbe kolorow z listy, ktore wystepuja dokladnie l_i razy.
// 3. Gdy zgadza sie wszystkie m kolorow, to cale okno jest nimi wypelnione i innych kolorow nie ma.
// 4. Jesli S>n, wynik to 0.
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

void solve(){
    int n=rd(),m=rd();
    vector<int> l(m),need(n+1,-1),cnt(n+1),a(n);
    ll S=0;
    for(int& x:l) x=rd(), S+=x;
    for(int x:l) need[rd()]=x;
    for(int& x:a) x=rd();
    int good=0,res=0;
    // zmienia licznik koloru c o x
    auto add=[&](int c,int x){
        good-=cnt[c]==need[c];
        cnt[c]+=x;
        good+=cnt[c]==need[c];
    };
    for(int i=0;i<n;i++){
        add(a[i],1);
        if(i>=S) add(a[i-S],-1);
        res+=i>=S-1 && good==m;
    }
    cout<<res<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
