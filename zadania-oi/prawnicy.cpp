// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Spotkanie zaczyna sie, gdy pewien z wybranych prawnikow staje sie wolny. Przegladamy
//    prawnikow po rosnacym a i dla kazdego a chcemy k najwiekszych wartosci b wsrod
//    dotychczasowych.
// 2. Trzymamy je w kopcu z minimum na wierzchu; spotkanie trwa wtedy od a do tego minimum.
// 3. Po znalezieniu najlepszego przedzialu [L,R] wypisujemy dowolnych k prawnikow z a<=L, b>=R.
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
    int n=rd(),k=rd();
    vector<pii> v(n);
    for(auto &x:v) x.first=rd(), x.second=rd();
    vector<pii> s=v;
    sort(s.begin(),s.end());
    priority_queue<int,vector<int>,greater<int>> q;
    int l=0,r=0;
    for(auto &x:s){
        q.push(x.second);
        if((int)q.size()>k) q.pop();
        if((int)q.size()==k && q.top()-x.first>r-l) l=x.first, r=q.top();
    }
    cout<<r-l<<endl;
    for(int i=0;i<n && k;i++)
        if(v[i].first<=l && v[i].second>=r) cout<<i+1<<(--k ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
