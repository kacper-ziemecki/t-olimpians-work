// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wysokosci osiagalne na danym x tworza przedzial [lo,hi], w ktorym dostepne sa
//    dokladnie liczby o parzystosci zgodnej z x.
// 2. Przejscie o d w prawo rozszerza przedzial o d z obu stron, a przeszkoda ucina go do (a,b).
// 3. Wysokosc y w punkcie x oznacza (x+y)/2 stukniec, wiec oplaca sie skonczyc jak najnizej:
//    wynik wyznacza lo przy ostatniej przeszkodzie (potem juz tylko spadamy).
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
    int n=rd();
    rd(); // polozenie mety nie wplywa na wynik
    ll lo=0,hi=0,x=0;
    while(n--){
        ll nx=rd(),a=rd(),b=rd(),d=nx-x;
        x=nx;
        lo=max(lo-d,a+1);
        hi=min(hi+d,b-1);
        // dopasowanie koncow do parzystosci x
        if((lo^x)&1) lo++;
        if((hi^x)&1) hi--;
        if(lo>hi){ cout<<"NIE"<<endl; return; }
    }
    cout<<(x+lo)/2<<endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
