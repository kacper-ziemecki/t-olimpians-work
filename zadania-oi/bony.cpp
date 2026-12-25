// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Bony sa tylko w paczkach do 1000000, wiec wieksze paczki nas nie interesuja.
// 2. Dla kazdego a pamietamy ostatnia sprawdzona wielokrotnosc: wczesniejsze sa juz sprzedane,
//    wiec nigdy nie trzeba do nich wracac.
// 3. Kazda wielokrotnosc sprawdzamy raz dla danego a, razem okolo M ln M krokow.
// 4. Gdy wielokrotnosci do M sie skoncza, pozostali klienci tego dnia na pewno nie dostana bonu.
//    Numer klienta moze sie nie miescic w int.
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

const int M=1000000;
int last_[M+1];
bool bon[M+1],sold[M+1];

void solve(){
    int m=rd();
    while(m--) bon[rd()]=true;
    int n=rd();
    vector<ll> res;
    ll client=0;
    while(n--){
        int a=rd(),cnt=0;
        while(cnt<a && last_[a]+a<=M){
            int c=last_[a]+=a;
            if(sold[c]) continue;
            sold[c]=true;
            cnt++;
            if(bon[c]) res.pb(client+cnt);
        }
        client+=a;
    }
    cout<<res.size()<<'\n';
    for(ll x:res) cout<<x<<'\n';
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
